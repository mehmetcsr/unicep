package com.unicep.kampus;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import org.json.*;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest micRequest;
    private Runnable afterNotification;
    private byte[] pendingFile;
    private String lessonPayload="[]";
    private static final String ORIGIN="https://unicep.local/";
    @Override public void onCreate(Bundle saved){
        super.onCreate(saved);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        if(Build.VERSION.SDK_INT>=30)getWindow().setDecorFitsSystemWindows(false);
        FrameLayout content=new FrameLayout(this);content.setBackgroundColor(Color.rgb(247,246,242));
        web=new WebView(this);web.setBackgroundColor(Color.rgb(247,246,242));content.addView(web,new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT));setContentView(content);
        if(Build.VERSION.SDK_INT>=30){content.setOnApplyWindowInsetsListener((v,insets)->{android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return WindowInsets.CONSUMED;});content.requestApplyInsets();}
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);settings.setMediaPlaybackRequiresUserGesture(true);settings.setSupportZoom(false);settings.setTextZoom(100);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);settings.setDatabaseEnabled(true);
        web.addJavascriptInterface(new Bridge(),"UniNative");
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl();if(!"unicep.local".equals(uri.getHost())||!"https".equals(uri.getScheme()))return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));
                String path=uri.getPath();if(path==null||path.equals("/"))path="/index.html";if(path.contains(".."))return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));
                String mime=path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":path.endsWith(".woff2")?"font/woff2":path.endsWith(".zip")?"application/zip":path.endsWith(".txt")?"text/plain":"text/html";
                try {return new WebResourceResponse(mime,"utf-8",getAssets().open("web"+path));}catch(IOException e){return new WebResourceResponse("text/plain","utf-8",new ByteArrayInputStream(new byte[0]));}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !r.getUrl().toString().startsWith(ORIGIN);}
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())toast("Ekran açılamadı. Uygulamayı yeniden açmayı dene.");}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(fileCallback!=null)fileCallback.onReceiveValue(null);fileCallback=callback;
                try {Intent intent=params.createIntent();intent.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(intent,100);return true;}catch(Exception e){fileCallback.onReceiveValue(null);fileCallback=null;toast("Dosya seçici açılamadı.");return false;}
            }
            @Override public void onPermissionRequest(PermissionRequest request){runOnUiThread(()->{
                if(!"unicep.local".equals(request.getOrigin().getHost())||!"https".equals(request.getOrigin().getScheme())){request.deny();return;}
                if(!Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){request.deny();return;}
                if(checkSelfPermission(Manifest.permission.RECORD_AUDIO)==PackageManager.PERMISSION_GRANTED)request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else {if(micRequest!=null)micRequest.deny();micRequest=request;requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO},101);}
            });}
            @Override public void onPermissionRequestCanceled(PermissionRequest request){if(micRequest==request)micRequest=null;}
            @Override public boolean onJsConfirm(WebView view,String url,String message,JsResult result){new AlertDialog.Builder(MainActivity.this).setTitle("UniCep").setMessage(message).setPositiveButton("Devam et",(d,w)->result.confirm()).setNegativeButton("Vazgeç",(d,w)->result.cancel()).setOnCancelListener(d->result.cancel()).show();return true;}
        });
        NotificationManager nm=(NotificationManager)getSystemService(NOTIFICATION_SERVICE);nm.createNotificationChannel(new NotificationChannel("unicep-reminders","UniCep hatırlatmaları",NotificationManager.IMPORTANCE_DEFAULT));
        web.loadUrl(ORIGIN);
    }
    private void toast(String text){runOnUiThread(()->Toast.makeText(this,text,Toast.LENGTH_LONG).show());}
    @Override public void onBackPressed(){web.evaluateJavascript("window.UniBack ? window.UniBack() : false",value->{if(!"true".equals(value))new AlertDialog.Builder(this).setTitle("UniCep’ten çıkılsın mı?").setMessage("Verilerin bu cihazda korunur.").setPositiveButton("Çık",(d,w)->finish()).setNegativeButton("Kal",null).show();});}
    @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==100){if(fileCallback!=null){fileCallback.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));fileCallback=null;}}if(request==103){byte[] bytes=pendingFile;pendingFile=null;if(result==RESULT_OK&&data!=null&&bytes!=null){Uri dest=data.getData();new Thread(()->{try(OutputStream out=getContentResolver().openOutputStream(dest)){out.write(bytes);toast("Dosya kaydedildi.");}catch(Exception e){toast("Dosya kaydedilemedi.");}}).start();}}}
    @Override public void onRequestPermissionsResult(int code,String[] perms,int[] results){super.onRequestPermissionsResult(code,perms,results);boolean granted=results.length>0&&results[0]==PackageManager.PERMISSION_GRANTED;if(code==101&&micRequest!=null){if(granted)micRequest.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else micRequest.deny();micRequest=null;}if(code==102){if(granted&&afterNotification!=null)afterNotification.run();else toast("Bildirim izni verilmedi. Hatırlatma oluşturulmadı.");afterNotification=null;}}
    private void save(String name,byte[] bytes,String mime){
        String safe=name.replaceAll("[^\\p{L}\\p{N}._ -]","_");if(safe.length()>100)safe=safe.substring(0,100);final String fileName=safe;
        if(Build.VERSION.SDK_INT>=29)new Thread(()->{Uri uri=null;try {ContentValues values=new ContentValues();values.put(MediaStore.MediaColumns.DISPLAY_NAME,fileName);values.put(MediaStore.MediaColumns.MIME_TYPE,mime);values.put(MediaStore.MediaColumns.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/UniCep");values.put(MediaStore.MediaColumns.IS_PENDING,1);uri=getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,values);if(uri==null)throw new IOException();try(OutputStream out=getContentResolver().openOutputStream(uri)){out.write(bytes);}values.clear();values.put(MediaStore.MediaColumns.IS_PENDING,0);getContentResolver().update(uri,values,null,null);toast("İndirilenler / UniCep klasörüne kaydedildi.");}catch(Exception e){if(uri!=null)getContentResolver().delete(uri,null,null);toast("Dosya kaydedilemedi. Depolama alanını kontrol et.");}}).start();
        else runOnUiThread(()->{if(pendingFile!=null){toast("Önceki dosya kaydını bitir.");return;}pendingFile=bytes;Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE,fileName);try{startActivityForResult(intent,103);}catch(Exception e){pendingFile=null;toast("Dosya kaydetme ekranı açılamadı.");}});
    }
    class Bridge {
        @JavascriptInterface public void syncLessons(String json,boolean askPermission){if(json.length()>100000)return;runOnUiThread(()->{lessonPayload=json;Runnable job=()->{try{JSONArray items=new JSONArray(lessonPayload);for(String id:getSharedPreferences("reminders",0).getAll().keySet())if(id.startsWith("lesson:"))ReminderReceiver.cancel(MainActivity.this,id);if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)return;for(int i=0;i<Math.min(items.length(),200);i++){JSONObject l=items.getJSONObject(i);String id=l.getString("id");if(!id.startsWith("lesson:"))continue;ReminderReceiver.weekly(MainActivity.this,id,l.getString("title"),l.getInt("day"),l.getInt("start"),l.getInt("lead"));}}catch(Exception e){toast("Ders hatırlatmaları ayarlanamadı.");}};job.run();if(askPermission&&Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){afterNotification=job;requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},102);}else if(askPermission)toast("Haftalık ders hatırlatma tercihleri uygulandı. Pil ayarlarına bağlı gecikme olabilir.");});}
        @JavascriptInterface public void share(String text){if(text.length()>15000)return;runOnUiThread(()->{try{startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT,text),"UniCep’ten paylaş"));}catch(Exception e){toast("Paylaşım ekranı açılamadı.");}});}
        @JavascriptInterface public void saveFile(String name,String data,String mime){if(data.length()>60000000){toast("Dosya çok büyük.");return;}new Thread(()->{try{save(name,Base64.decode(data,Base64.DEFAULT),mime);}catch(Exception e){toast("Dosya çözümlenemedi.");}}).start();}
        @JavascriptInterface public void exportSource(){new Thread(()->{try(InputStream in=getAssets().open("web/source.zip")){ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[8192];int n;while((n=in.read(buffer))!=-1)out.write(buffer,0,n);save("UniCep-kaynak-kodu.zip",out.toByteArray(),"application/zip");}catch(Exception e){toast("Kaynak arşivi açılamadı.");}}).start();}
        @JavascriptInterface public void schedule(String id,String title,long at){if(at<=System.currentTimeMillis()||at>System.currentTimeMillis()+366L*86400000L)return;runOnUiThread(()->{Runnable job=()->{ReminderReceiver.schedule(MainActivity.this,id,title,at,true);toast("Yerel hatırlatma oluşturuldu.");};if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED){afterNotification=job;requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},102);}else job.run();});}
        @JavascriptInterface public void cancelReminder(String id){ReminderReceiver.cancel(MainActivity.this,id);}
        @JavascriptInterface public void cancelAllReminders(){for(String id:getSharedPreferences("reminders",0).getAll().keySet())ReminderReceiver.cancel(MainActivity.this,id);}
    }
    @Override protected void onPause(){super.onPause();web.evaluateJavascript("if(window.UniPause)window.UniPause()",null);}
    @Override protected void onDestroy(){if(fileCallback!=null)fileCallback.onReceiveValue(null);if(micRequest!=null)micRequest.deny();web.removeJavascriptInterface("UniNative");web.destroy();super.onDestroy();}
}
