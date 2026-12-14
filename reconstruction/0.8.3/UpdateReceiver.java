package com.oxieg3n.thornshift;
import android.app.*;
import android.content.*;
import android.content.pm.PackageInstaller;
import android.os.Build;

/** Explicit installer results and Android-supported reopen fallback. */
public final class UpdateReceiver extends BroadcastReceiver {
    static final String RESULT="com.oxieg3n.brambleball.controltest.INSTALL_RESULT";
    @Override public void onReceive(Context c,Intent i){
        if(RESULT.equals(i.getAction())){
            StartupGate gate=StartupGate.active.get();if(gate!=null)gate.result(i);
            else if(i.getIntExtra(PackageInstaller.EXTRA_STATUS,PackageInstaller.STATUS_FAILURE)==PackageInstaller.STATUS_PENDING_USER_ACTION){int session=i.getIntExtra("session",-1);if(session>=0)try{c.getPackageManager().getPackageInstaller().abandonSession(session);}catch(Exception ignored){}}
        }else if(Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())){
            Intent launch=c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());if(launch==null)return;
            NotificationManager nm=c.getSystemService(NotificationManager.class);if(nm==null||!nm.areNotificationsEnabled())return;
            if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED)return;
            nm.createNotificationChannel(new NotificationChannel("bb-updates","Bramble Ball updates",NotificationManager.IMPORTANCE_DEFAULT));
            PendingIntent reopen=PendingIntent.getActivity(c,1,launch,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            nm.notify(831,new Notification.Builder(c,"bb-updates").setSmallIcon(android.R.drawable.stat_sys_download_done).setContentTitle("Bramble Ball updated").setContentText("Tap to return to the arena.").setContentIntent(reopen).setAutoCancel(true).build());
        }
    }
}
