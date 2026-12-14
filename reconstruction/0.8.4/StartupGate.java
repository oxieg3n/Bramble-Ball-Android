package com.oxieg3n.thornshift;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.*;
import java.lang.ref.WeakReference;
import javax.net.ssl.HttpsURLConnection;

/** Direct channel only. WebView never receives network or installer access. */
final class StartupGate {
    static WeakReference<StartupGate> active = new WeakReference<>(null);
    private final Activity a;
    private final Runnable play;
    private final ExecutorService work=Executors.newSingleThreadExecutor();
    private final LinearLayout panel;
    private final TextView status;
    private final Button proceed, skip;
    private final Runner runner;
    private volatile boolean stopped;
    private volatile HttpsURLConnection connection;
    private boolean resumed, committed, submitting;
    private File apk;
    private Intent pendingConfirmation;
    private int session=-1;
    private final String token=UUID.randomUUID().toString();
    private long deadline;
    private int shown=-1;
    private String installedVersion="";
    private long installedCode=-1;
    private boolean releaseNoticeShown;

    StartupGate(Activity activity, FrameLayout arena, Runnable startGame) {
        a=activity; play=startGame; active=new WeakReference<>(this);
        readInstalledVersion();
        panel=new LinearLayout(a); panel.setOrientation(LinearLayout.VERTICAL); panel.setGravity(Gravity.CENTER); panel.setPadding(24,12,24,12);
        panel.setBackgroundColor(0xff101624);
        try(InputStream in=a.getAssets().open("update-background.webp")) {
            android.graphics.drawable.Drawable art=android.graphics.drawable.Drawable.createFromStream(in,null);
            if(art!=null){art.setColorFilter(0x99000000,PorterDuff.Mode.SRC_OVER);panel.setBackground(art);}
        } catch(IOException ignored){}
        TextView title=new TextView(a); title.setText("BRAMBLE BALL"); title.setTextColor(0xffffd36a); title.setTextSize(38); title.setGravity(Gravity.CENTER); title.setTypeface(Typeface.DEFAULT,Typeface.BOLD_ITALIC);
        panel.addView(title,new LinearLayout.LayoutParams(-1,0,1));
        TextView version=new TextView(a);version.setText(String.format(java.util.Locale.ROOT,"VERSION %s",installedVersion));version.setTextColor(0xffc9dfca);version.setTextSize(16);version.setGravity(Gravity.CENTER);panel.addView(version,new LinearLayout.LayoutParams(-1,-2));
        status=new TextView(a); status.setTextColor(Color.WHITE); status.setTextSize(18); status.setGravity(Gravity.CENTER); status.setText("Checking for updates…"); panel.addView(status,new LinearLayout.LayoutParams(-1,-2));
        LinearLayout buttons=new LinearLayout(a); buttons.setGravity(Gravity.CENTER);
        proceed=new Button(a); proceed.setText("Allow installation"); proceed.setVisibility(View.GONE); buttons.addView(proceed);
        skip=new Button(a);skip.setText("Play now / cancel");skip.setOnClickListener(v->leave());buttons.addView(skip);
        if(Build.VERSION.SDK_INT>=33&&a.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){Button notify=new Button(a);notify.setText("Reopen notification");notify.setOnClickListener(v->a.requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},831));buttons.addView(notify);}
        panel.addView(buttons,new LinearLayout.LayoutParams(-1,-2));
        runner=new Runner(a);panel.addView(runner,new LinearLayout.LayoutParams(-1,(int)(76*a.getResources().getDisplayMetrics().density)));
        arena.addView(panel,new FrameLayout.LayoutParams(-1,-1));
        work.execute(this::check);
    }
    @SuppressWarnings("deprecation") private void readInstalledVersion(){
        try{PackageInfo info=a.getPackageManager().getPackageInfo(a.getPackageName(),0);installedVersion=info.versionName;installedCode=Build.VERSION.SDK_INT>=28?info.getLongVersionCode():info.versionCode;}catch(PackageManager.NameNotFoundException ignored){}
    }
    private void readyToPlay(){
        if(installedCode>=0&&a.getSharedPreferences("bb-update-ui",Context.MODE_PRIVATE).getLong("last_shown_code",-1)<installedCode){
            releaseNoticeShown=true;status.setText(String.format(java.util.Locale.ROOT,"Bramble Ball %s is running.",installedVersion));skip.setText("Play");proceed.setVisibility(View.GONE);runner.setVisibility(View.INVISIBLE);
        }else leave();
    }
    private void guard() throws IOException { if(stopped||Thread.currentThread().isInterrupted()||SystemClock.elapsedRealtime()>deadline) throw new IOException("Cancelled or timed out"); }
    private HttpsURLConnection open(String address, boolean asset) throws IOException {
        URL url=new URL(address);
        for(int hops=0;hops<=4;hops++){
            guard(); HttpsURLConnection c=(HttpsURLConnection)url.openConnection(); connection=c;
            c.setConnectTimeout(5000);c.setReadTimeout(5000);c.setInstanceFollowRedirects(false);c.setUseCaches(false);c.setRequestProperty("Accept-Encoding","identity");c.setRequestProperty("User-Agent","BrambleBall-Direct-Updater/1");
            int code=c.getResponseCode();guard();
            if(code==200){String encoding=c.getContentEncoding();if(encoding!=null&&!encoding.equalsIgnoreCase("identity"))throw new IOException("Unexpected encoding");return c;}
            String location=c.getHeaderField("Location");c.disconnect();connection=null;
            if(!asset||!(code==301||code==302||code==303||code==307||code==308))throw new IOException("HTTP "+code);
            url=UpdatePolicy.redirect(url,location);
        } throw new IOException("Too many redirects");
    }
    private void disconnect(){HttpsURLConnection c=connection;connection=null;if(c!=null)c.disconnect();}
    @SuppressWarnings("deprecation") private boolean identity(PackageInfo info, UpdatePolicy.Candidate candidate) {
        if(info==null||!UpdatePolicy.ID.equals(info.packageName))return false;
        Signature[] signatures;
        if(Build.VERSION.SDK_INT>=28){if(info.signingInfo==null)return false;signatures=info.signingInfo.getApkContentsSigners();}else signatures=info.signatures;
        long version=Build.VERSION.SDK_INT>=28?info.getLongVersionCode():info.versionCode;
        return signatures!=null&&signatures.length==1&&UpdatePolicy.CERT.equals(UpdatePolicy.hex(UpdatePolicy.sha().digest(signatures[0].toByteArray())))&&(candidate==null||(version==candidate.code&&candidate.version.equals(info.versionName)));
    }
    private int signatureFlags(){return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;}
    @SuppressWarnings("deprecation") private void check(){
        File temp=null; boolean downloading=false;
        try{
            File[] stale=a.getCacheDir().listFiles((dir,name)->name.startsWith("bb-update-")&&name.endsWith(".apk"));
            if(stale!=null)for(File f:stale)if(System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();
            PackageInfo installed=a.getPackageManager().getPackageInfo(a.getPackageName(),signatureFlags());
            if(!identity(installed,null)){ui(this::leave);return;}
            long current=Build.VERSION.SDK_INT>=28?installed.getLongVersionCode():installed.versionCode;
            deadline=SystemClock.elapsedRealtime()+12000;
            HttpsURLConnection feed=open(UpdatePolicy.FEED,false);ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            try(InputStream in=feed.getInputStream()){byte[] buf=new byte[1024];int n;while((n=in.read(buf))!=-1){guard();if(bytes.size()+n>4096)throw new IOException("Feed too large");bytes.write(buf,0,n);}}finally{disconnect();}
            UpdatePolicy.Candidate c=UpdatePolicy.parse(new String(bytes.toByteArray(),StandardCharsets.UTF_8),current);
            if(c==null){ui(this::readyToPlay);return;}
            downloading=true;deadline=SystemClock.elapsedRealtime()+180000;
            temp=File.createTempFile("bb-update-",".apk",a.getCacheDir());
            ui(()->{status.setText("Downloading "+c.version);runner.setProgress(0);});
            HttpsURLConnection dl=open(c.url,true);long len=dl.getContentLengthLong();if(len!=-1&&len!=c.size)throw new IOException("Incorrect Content-Length");
            try(InputStream in=dl.getInputStream();FileOutputStream out=new FileOutputStream(temp)){
                UpdatePolicy.copyVerified(in,out,c,this::guard,n->{int p=(int)(n*100/c.size);if(p!=shown){shown=p;ui(()->runner.setProgress(p));}});out.getFD().sync();
            }finally{disconnect();}
            guard();if(!identity(a.getPackageManager().getPackageArchiveInfo(temp.getAbsolutePath(),signatureFlags()),c))throw new IOException("APK identity mismatch");
            File verified=temp;temp=null; a.runOnUiThread(()->{if(stopped){verified.delete();return;}apk=verified;status.setText("Update verified. Android may ask you to confirm.");installIfAllowed();});
        }catch(Exception e){if(downloading)ui(()->failure("Update unavailable. You can keep playing."));else ui(()->{Toast.makeText(a,"Update check unavailable; playing offline.",Toast.LENGTH_SHORT).show();readyToPlay();});}
        finally{disconnect();if(temp!=null)temp.delete();}
    }
    private void ui(Runnable task){a.runOnUiThread(()->{if(!stopped)task.run();});}
    private void installIfAllowed(){
        if(stopped||apk==null||committed||submitting)return;
        if(!resumed)return;
        if(!a.getPackageManager().canRequestPackageInstalls()){
            status.setText("Allow Bramble Ball to install its verified update, or play now.");proceed.setVisibility(View.VISIBLE);
            proceed.setOnClickListener(v->{try{a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+a.getPackageName())));}catch(Exception e){failure("Install permission unavailable.");}});return;
        }
        proceed.setVisibility(View.GONE);submitting=true;skip.setEnabled(true);status.setText("Preparing Android installation…");
        File verified=apk;work.execute(()->{
            PackageInstaller installer=a.getPackageManager().getPackageInstaller();int id=-1;
            try{
                PackageInstaller.SessionParams params=new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);params.setAppPackageName(UpdatePolicy.ID);params.setSize(verified.length());
                if(Build.VERSION.SDK_INT>=31)params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_REQUIRED);
                id=installer.createSession(params);final int sid=id;
                try(PackageInstaller.Session s=installer.openSession(id);InputStream in=new FileInputStream(verified);OutputStream out=s.openWrite("base.apk",0,verified.length())){
                    byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1){if(stopped)throw new IOException("Cancelled");out.write(buf,0,n);}s.fsync(out);
                }
                a.runOnUiThread(()->{if(stopped){abandon(sid);return;}session=sid;committed=true;submitting=false;skip.setEnabled(true);status.setText("Waiting for Android confirmation…");
                        try(PackageInstaller.Session opened=installer.openSession(sid)){
                            Intent callback=new Intent(a,UpdateReceiver.class).setAction(UpdateReceiver.RESULT).putExtra("token",token).putExtra("session",sid);
                            int flags=PendingIntent.FLAG_UPDATE_CURRENT|(Build.VERSION.SDK_INT>=31?PendingIntent.FLAG_MUTABLE:0);
                            opened.commit(PendingIntent.getBroadcast(a,sid,callback,flags).getIntentSender());
                        }catch(Exception e){abandon(sid);committed=false;failure("Could not start Android installation.");}
                    });
            }catch(Exception e){if(id>=0)abandon(id);ui(()->{submitting=false;failure("Could not prepare installation.");});}
            finally{verified.delete();}
        });
    }
    void resume(){resumed=true;if(stopped)return;if(pendingConfirmation!=null){Intent i=pendingConfirmation;pendingConfirmation=null;confirm(i);}else if(apk!=null&&!committed&&!submitting){installIfAllowed();}}
    void pause(){resumed=false;}
    boolean back(){if(stopped)return false;leave();return true;}
    void result(Intent i){
        if(stopped||!token.equals(i.getStringExtra("token"))||session!=i.getIntExtra("session",-1))return;
        int result=i.getIntExtra(PackageInstaller.EXTRA_STATUS,PackageInstaller.STATUS_FAILURE);
        if(result==PackageInstaller.STATUS_PENDING_USER_ACTION){Intent action=i.getParcelableExtra(Intent.EXTRA_INTENT);if(action==null){failure("Android confirmation unavailable.");return;}if(resumed)confirm(action);else pendingConfirmation=action;}
        else if(result==PackageInstaller.STATUS_SUCCESS){status.setText("Installed. Reopen Bramble Ball if Android closes it.");if(resumed){Intent launch=a.getPackageManager().getLaunchIntentForPackage(a.getPackageName());if(launch!=null){launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TASK);a.startActivity(launch);a.finish();}}}
        else{committed=false;failure("Installation cancelled or rejected. Existing game is intact.");}
    }
    private void confirm(Intent i){try{a.startActivity(i);}catch(Exception e){failure("Could not open Android confirmation.");}}
    private void abandon(int id){try{a.getPackageManager().getPackageInstaller().abandonSession(id);}catch(Exception ignored){}}
    private void failure(String message){if(session>=0)abandon(session);session=-1;pendingConfirmation=null;if(apk!=null){apk.delete();apk=null;}committed=false;submitting=false;status.setText(message);skip.setEnabled(true);skip.setText("Play now");proceed.setVisibility(View.GONE);}
    private void leave(){if(stopped)return;if(releaseNoticeShown)a.getSharedPreferences("bb-update-ui",Context.MODE_PRIVATE).edit().putLong("last_shown_code",installedCode).apply();destroy();ViewGroup parent=(ViewGroup)panel.getParent();if(parent!=null)parent.removeView(panel);play.run();}
    void destroy(){if(stopped)return;stopped=true;if(active.get()==this)active.clear();work.shutdownNow();new Thread(this::disconnect,"bb-close").start();if(apk!=null)apk.delete();if(session>=0)abandon(session);}

    /** Position follows bytes; only legs cycle with time. */
    private static final class Runner extends View {
        final Paint p=new Paint(3);int percent=-1;Runner(Context c){super(c);}void setProgress(int n){percent=n;setContentDescription("Download "+n+" percent");invalidate();}
        void line(Canvas c,float x,float y,float x2,float y2,int color,float width){p.setColor(color);p.setStrokeWidth(width);p.setStrokeCap(Paint.Cap.ROUND);c.drawLine(x,y,x2,y2,p);}
        @Override protected void onDraw(Canvas c){super.onDraw(c);float h=getHeight(),w=getWidth(),left=h*.36f,right=w-left;float q=Math.max(0,percent)/100f,x=left+(right-left)*q,y=h*.58f;
            line(c,left,h*.82f,right,h*.82f,0xff253849,h*.10f);line(c,left,h*.82f,x,h*.82f,0xff73f33b,h*.10f);
            float swing=percent>=0&&percent<100?(float)Math.sin(SystemClock.elapsedRealtime()/90.0)*h*.10f:0;
            line(c,x,y,x-h*.13f+swing,y+h*.19f,0xff839643,h*.07f);line(c,x,y,x+h*.13f-swing,y+h*.19f,0xffb1ca51,h*.07f);
            p.setColor(0xff435564);c.drawOval(x-h*.12f,y-h*.22f,x+h*.11f,y+h*.04f,p);p.setColor(0xff90cb45);c.drawOval(x-h*.12f,y-h*.43f,x+h*.12f,y-h*.22f,p);
            Path ear=new Path();ear.moveTo(x-h*.08f,y-h*.38f);ear.lineTo(x-h*.23f,y-h*.47f);ear.lineTo(x-h*.11f,y-h*.27f);ear.close();c.drawPath(ear,p);p.setColor(0xff263321);c.drawCircle(x+h*.06f,y-h*.36f,h*.022f,p);p.setColor(0xffffe5a4);Path tusk=new Path();tusk.moveTo(x+h*.09f,y-h*.24f);tusk.lineTo(x+h*.17f,y-h*.34f);tusk.lineTo(x+h*.15f,y-h*.23f);tusk.close();c.drawPath(tusk,p);
            line(c,x-h*.05f,y-h*.16f,x+h*.21f,y-h*.25f,0xff99ce4d,h*.065f);Path crystal=new Path();crystal.moveTo(x+h*.23f,y-h*.46f);crystal.lineTo(x+h*.33f,y-h*.28f);crystal.lineTo(x+h*.23f,y-h*.10f);crystal.lineTo(x+h*.15f,y-h*.28f);crystal.close();p.setColor(0xff63fff1);c.drawPath(crystal,p);
            p.setColor(Color.WHITE);p.setTextSize(h*.19f);p.setTextAlign(Paint.Align.CENTER);c.drawText(percent<0?"Checking…":percent+"%",w/2,h*.99f,p);if(percent>=0&&percent<100)postInvalidateDelayed(50);
        }
    }
}
