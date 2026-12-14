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
            releaseNoticeShown=true;status.setText(String.format(java.util.Locale.ROOT,"Bramble Ball %s is running.",installedVersion));skip.setText("Play");proceed.setVisibility(View.GONE);runner.ready();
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
    void resume(){resumed=true;if(stopped)return;runner.setPaused(false);if(pendingConfirmation!=null){Intent i=pendingConfirmation;pendingConfirmation=null;confirm(i);}else if(apk!=null&&!committed&&!submitting){installIfAllowed();}}
    void pause(){resumed=false;runner.setPaused(true);}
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
    private void failure(String message){runner.stop();if(session>=0)abandon(session);session=-1;pendingConfirmation=null;if(apk!=null){apk.delete();apk=null;}committed=false;submitting=false;status.setText(message);skip.setEnabled(true);skip.setText("Play now");proceed.setVisibility(View.GONE);}
    private void leave(){if(stopped)return;if(releaseNoticeShown)a.getSharedPreferences("bb-update-ui",Context.MODE_PRIVATE).edit().putLong("last_shown_code",installedCode).apply();destroy();ViewGroup parent=(ViewGroup)panel.getParent();if(parent!=null)parent.removeView(panel);play.run();}
    void destroy(){if(stopped)return;stopped=true;runner.stop();if(active.get()==this)active.clear();work.shutdownNow();new Thread(this::disconnect,"bb-close").start();if(apk!=null)apk.delete();if(session>=0)abandon(session);}

    /** Original mint Runner artwork; pose animates, horizontal position follows bytes. */
    private static final class Runner extends View {
        // game/art/cache/crew.json: Runner/#41ffd3/0/0 = [0,864,432,144].
        private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
        private final Paint.FontMetrics metrics=new Paint.FontMetrics();
        private final Bitmap sprite;
        private int percent=-1;
        private boolean ready, paused, downloading;
        private String label="Checking…";

        Runner(Context context){
            super(context);
            p.setStrokeCap(Paint.Cap.ROUND);
            p.setTextAlign(Paint.Align.CENTER);
            sprite=loadSprite(context);
            setContentDescription("Checking for updates");
        }
        private static Bitmap loadSprite(Context context){
            try(InputStream in=context.getAssets().open("update-runner.webp")){
                Bitmap atlas=BitmapFactory.decodeStream(in);
                if(atlas==null)return null;
                try{
                    if(atlas.getWidth()<1008||atlas.getHeight()<576)return null;
                    return Bitmap.createBitmap(atlas,864,432,144,144);
                }finally{atlas.recycle();}
            }catch(IOException ignored){return null;}
        }
        void setProgress(int value){
            percent=Math.max(0,Math.min(100,value));
            ready=false;downloading=percent<100;label=percent+"%";
            setContentDescription("Download "+percent+" percent");invalidate();
        }
        void ready(){
            ready=true;downloading=false;percent=-1;label="Ready";
            setContentDescription("Crystal runner ready to play");invalidate();
        }
        void setPaused(boolean value){paused=value;invalidate();}
        void stop(){downloading=false;invalidate();}
        private void line(Canvas canvas,float x,float y,float end,int color,float width){
            p.setColor(color);p.setStrokeWidth(width);canvas.drawLine(x,y,end,y,p);
        }
        private void boot(Canvas canvas,float start,float end,float lift){
            canvas.save();
            canvas.translate(0,-lift);
            canvas.clipRect(start,116,end,144);
            canvas.drawBitmap(sprite,0,0,p);
            canvas.restore();
        }
        @Override protected void onDraw(Canvas canvas){
            super.onDraw(canvas);
            float h=getHeight(),w=getWidth();
            if(h<=0||w<=0)return;
            // Visible tile bounds are x13..130, y20..132. Margin includes lean,
            // filtering and the boot pose at both endpoints, even in narrow views.
            float scale=Math.min(h*.65f/113f,w/224f),margin=78*scale;
            float left=margin,right=w-margin;
            float x=ready?w*.5f:left+(right-left)*Math.max(0,percent)/100f;
            float track=h*.74f,feet=track-h*.025f;
            boolean animate=downloading&&!paused&&isShown()&&getWindowVisibility()==VISIBLE;
            float phase=animate?(float)(SystemClock.elapsedRealtime()%720L)*(float)(Math.PI*2/720):0;
            float stride=(float)Math.sin(phase);
            if(!ready){
                line(canvas,left,track,right,0xff253849,h*.045f);
                if(percent>0)line(canvas,left,track,x,0xff41ffd3,h*.045f);
            }
            if(sprite!=null){
                p.setColor(0x66000000);
                canvas.drawOval(x-25*scale,feet-2*scale,x+25*scale,feet+4*scale,p);
                p.setColor(Color.WHITE);
                canvas.save();
                canvas.translate(x,feet);
                canvas.scale(scale,scale);
                canvas.translate(-72,-133);
                if(animate){
                    // Tiny alternating lifts affect the original soles only. The
                    // unchanged torso overlaps their join; no invented limbs.
                    canvas.translate(0,-(1-(float)Math.cos(phase*2))*1.4f);
                    canvas.rotate(2.5f+stride*1.3f,72,128);
                    boot(canvas,40,72,Math.max(0,stride)*2);
                    boot(canvas,72,104,Math.max(0,-stride)*2);
                    canvas.save();canvas.clipRect(0,0,144,121);
                    canvas.drawBitmap(sprite,0,0,p);canvas.restore();
                }else canvas.drawBitmap(sprite,0,0,p);
                canvas.restore();
            }
            p.setColor(Color.WHITE);p.setTextSize(h*.17f);p.getFontMetrics(metrics);
            canvas.drawText(label,w*.5f,h-metrics.bottom-h*.015f,p);
            if(animate)postInvalidateDelayed(50);
        }
    }
}
