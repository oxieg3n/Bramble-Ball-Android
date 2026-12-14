package com.oxieg3n.thornshift;

import java.io.*;
import java.net.*;
import java.security.*;
import java.util.Locale;
import java.util.regex.*;

/** Deliberately narrow, versioned direct-distribution protocol. No Android dependencies. */
final class UpdatePolicy {
    static final String ID = "com.oxieg3n.brambleball.controltest";
    static final String CERT = "7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935";
    static final String ROOT = "https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/";
    static final String FEED = "https://raw.githubusercontent.com/oxieg3n/Bramble-Ball-Android/main/updates/control-test/latest.json";
    static final long MAX = 128L * 1024 * 1024;
    private static final Pattern MANIFEST = Pattern.compile("\\s*\\{\\s*\"schema\"\\s*:\\s*1\\s*,\\s*\"packageName\"\\s*:\\s*\"" + Pattern.quote(ID) + "\"\\s*,\\s*\"versionCode\"\\s*:\\s*([1-9][0-9]{0,9})\\s*,\\s*\"versionName\"\\s*:\\s*\"([0-9]{1,4}\\.[0-9]{1,4}\\.[0-9]{1,4})\"\\s*,\\s*\"url\"\\s*:\\s*\"([^\"\\\\\\s]{1,512})\"\\s*,\\s*\"size\"\\s*:\\s*([1-9][0-9]{0,8})\\s*,\\s*\"sha256\"\\s*:\\s*\"([a-f0-9]{64})\"\\s*\\}\\s*");
    static final class Candidate {
        final int code; final String version, url, hash; final long size;
        Candidate(int c, String v, String u, long s, String h) { code=c; version=v; url=u; size=s; hash=h; }
    }
    static Candidate parse(String json, long installed) throws IOException {
        if (json.length()>4096) throw new IOException("Feed too long");
        Matcher m=MANIFEST.matcher(json);
        if (!m.matches()) throw new IOException("Invalid feed schema");
        long code=Long.parseLong(m.group(1)), size=Long.parseLong(m.group(4));
        String v=m.group(2), url=m.group(3);
        if (code>Integer.MAX_VALUE || size>MAX || !url.equals(ROOT+"v"+v+"/Bramble-Ball-"+v+"-Control-Test.apk")) throw new IOException("Invalid candidate");
        if (code<=installed) return null;
        return new Candidate((int)code,v,url,size,m.group(5));
    }
    static URL redirect(URL from, String location) throws IOException {
        if (location==null || location.length()>8192) throw new IOException("Invalid redirect");
        URL to=new URL(from,location);
        String host=to.getHost().toLowerCase(Locale.ROOT);
        if (!to.getProtocol().equals("https") || to.getUserInfo()!=null || (to.getPort()!=-1 && to.getPort()!=443) || to.getRef()!=null || !(host.equals("release-assets.githubusercontent.com") || host.equals("objects.githubusercontent.com"))) throw new IOException("Blocked redirect");
        return to;
    }
    interface Progress { void bytes(long count); }
    interface Guard { void check() throws IOException; }
    static String hex(byte[] data) { StringBuilder s=new StringBuilder(); for(byte b:data) s.append(String.format(Locale.ROOT,"%02x",b&255)); return s.toString(); }
    static MessageDigest sha() { try { return MessageDigest.getInstance("SHA-256"); } catch(NoSuchAlgorithmException e){throw new AssertionError(e);} }
    static void copyVerified(InputStream in, OutputStream out, Candidate c, Guard guard, Progress progress) throws IOException {
        byte[] buf=new byte[32768]; long count=0; MessageDigest md=sha();
        while(true) { guard.check(); int n=in.read(buf); guard.check(); if(n<0) break; if(n==0) continue;
            if(n>c.size-count) throw new IOException("Oversize APK");
            out.write(buf,0,n); md.update(buf,0,n); count+=n; progress.bytes(count);
        }
        if(count!=c.size || !hex(md.digest()).equals(c.hash)) throw new IOException("APK hash/length mismatch");
    }
}
