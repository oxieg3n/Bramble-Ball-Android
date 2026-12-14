package com.oxieg3n.thornshift;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
final class UpdatePolicyTest {
    static int tests=0;
    interface Checked { void run() throws Exception; }
    static void ok(boolean b) { tests++; if(!b) throw new AssertionError("check "+tests); }
    static void bad(Checked c) throws Exception { tests++; try{c.run();}catch(IOException expected){return;}throw new AssertionError("expected failure "+tests); }
    public static void main(String[] args) throws Exception {
        byte[] data="apk".getBytes(StandardCharsets.UTF_8);
        String hash=UpdatePolicy.hex(UpdatePolicy.sha().digest(data));
        String url=UpdatePolicy.ROOT+"v0.8.4/Bramble-Ball-0.8.4-Control-Test.apk";
        String json="{\"schema\":1,\"packageName\":\""+UpdatePolicy.ID+"\",\"versionCode\":14,\"versionName\":\"0.8.4\",\"url\":\""+url+"\",\"size\":3,\"sha256\":\""+hash+"\"}";
        UpdatePolicy.Candidate c=UpdatePolicy.parse(json,13); ok(c.code==14 && c.size==3 && c.hash.equals(hash));
        ok(UpdatePolicy.parse(json,14)==null); ok(UpdatePolicy.parse(json,15)==null);
        for(String broken:new String[]{json.replace("14,","0,"),json.replace("14,","2147483648,"),json.replace("3,\"sha","134217729,\"sha"),json.replace(UpdatePolicy.ID,"wrong"),json.replace("https://github.com","http://github.com"),json.replace("github.com/","github.com.evil/"),json.replace("v0.8.4/","v0.8.3/"),json.replace("\"schema\":1","\"schema\":1,\"schema\":1"),json.replace(hash,"00"),json+"{}"}) bad(()->UpdatePolicy.parse(broken,13));
        URL from=new URL(url); ok(UpdatePolicy.redirect(from,"https://release-assets.githubusercontent.com/a?token=x").getHost().equals("release-assets.githubusercontent.com"));
        for(String red:new String[]{"http://release-assets.githubusercontent.com/a","https://release-assets.githubusercontent.com.evil/a","https://evil@release-assets.githubusercontent.com/a","https://objects.githubusercontent.com:444/a","/other","https://objects.githubusercontent.com/a#b"}) bad(()->UpdatePolicy.redirect(from,red));
        ByteArrayOutputStream out=new ByteArrayOutputStream(); long[] progress={0};
        UpdatePolicy.copyVerified(new ByteArrayInputStream(data),out,c,()->{},n->progress[0]=n);ok(out.size()==3 && progress[0]==3);
        for(byte[] bytes:new byte[][]{{1,2},{1,2,3},{1,2,3,4}}) bad(()->UpdatePolicy.copyVerified(new ByteArrayInputStream(bytes),new ByteArrayOutputStream(),c,()->{},n->{}));
        bad(()->UpdatePolicy.copyVerified(new ByteArrayInputStream(data),new ByteArrayOutputStream(),c,()->{throw new IOException("cancelled");},n->{}));
        System.out.println(tests+" updater policy checks passed");
    }
}
