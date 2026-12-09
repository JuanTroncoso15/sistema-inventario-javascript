package mx.edu.dmi.inventario;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.*;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;

/** Contenedor de un único origen HTTPS. No almacena credenciales ni implementa otra API. */
public final class MainActivity extends Activity {
    private WebView web;
    private LinearLayout layout;
    private Button retry;
    private ValueCallback<Uri[]> picker;
    private String pendingJson;
    private WebMessagePort port;
    private final Uri origin = Uri.parse(BuildConfig.INVENTORY_URL);
    private boolean sameOrigin(Uri uri) {
        return "https".equals(uri.getScheme()) && origin.getHost().equals(uri.getHost())
            && (origin.getPort()==-1?443:origin.getPort())==(uri.getPort()==-1?443:uri.getPort())
            && uri.getUserInfo()==null;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);
        // Respeta barras de sistema con target SDK 35.
        layout.setOnApplyWindowInsetsListener((v,insets)->{v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());return insets;});
        retry=new Button(this);retry.setText("Sin conexión. Reintentar");retry.setVisibility(android.view.View.GONE);
        retry.setOnClickListener(v->{retry.setVisibility(android.view.View.GONE);web.loadUrl(BuildConfig.INVENTORY_URL);});
        layout.addView(retry);
        web=new WebView(this);layout.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(layout);
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        CookieManager.getInstance().setAcceptCookie(true);CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return !sameOrigin(request.getUrl());}
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                String scheme=request.getUrl().getScheme();
                if (("http".equals(scheme)||"https".equals(scheme))&&!sameOrigin(request.getUrl()))
                    return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",java.util.Collections.emptyMap(),new java.io.ByteArrayInputStream(new byte[0]));
                return null;
            }
            @Override public void onPageStarted(WebView view,String url,android.graphics.Bitmap icon){if(port!=null){port.close();port=null;}}
            @Override public void onReceivedSslError(WebView view,SslErrorHandler handler,android.net.http.SslError error){handler.cancel();retry.setVisibility(android.view.View.VISIBLE);}
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){if(request.isForMainFrame())retry.setVisibility(android.view.View.VISIBLE);}
            @Override public void onPageCommitVisible(WebView view,String url){
                if(!sameOrigin(Uri.parse(url)))return;
                // Canal transferido solo al documento superior del origen HTTPS permitido.
                WebMessagePort[] ports=view.createWebMessageChannel();port=ports[0];
                port.setWebMessageCallback(new WebMessagePort.WebMessageCallback(){
                    @Override public void onMessage(WebMessagePort source,WebMessage message){
                        try {
                            JSONObject data=new JSONObject(message.getData());
                            String filename=data.getString("filename"),raw=data.getString("raw");
                            if(pendingJson!=null||raw.length()>2097152||!(filename.equals("inventario-respaldo.json")||filename.equals("inventario-local-respaldo.json")))return;
                            pendingJson=raw;
                            Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,filename);
                            startActivityForResult(save,11);
                        } catch(Exception e){pendingJson=null;Toast.makeText(MainActivity.this,"No se pudo preparar el respaldo.",Toast.LENGTH_LONG).show();}
                    }
                });
                view.evaluateJavascript("window.addEventListener('message',function bind(e){if(e.data==='inventory-download'&&e.ports[0]){window.InventoryNativeDownload=e.ports[0];window.removeEventListener('message',bind);}});",ignored->view.postWebMessage(new WebMessage("inventory-download",new WebMessagePort[]{ports[1]}),origin));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){request.deny();}
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(picker!=null)picker.onReceiveValue(null);picker=callback;
                try {startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json"),10);}
                catch(Exception e){picker.onReceiveValue(null);picker=null;}return true;
            }
        });
        web.loadUrl(BuildConfig.INVENTORY_URL);
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==10&&picker!=null){picker.onReceiveValue(result==RESULT_OK&&data!=null?new Uri[]{data.getData()}:null);picker=null;}
        if(request==11){
            String raw=pendingJson;pendingJson=null;
            if(result==RESULT_OK&&data!=null&&raw!=null){
                try(java.io.OutputStream stream=getContentResolver().openOutputStream(data.getData())){
                    if(stream==null)throw new java.io.IOException();stream.write(raw.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this,"Respaldo guardado.",Toast.LENGTH_SHORT).show();
                }catch(Exception e){Toast.makeText(this,"No se pudo guardar el respaldo.",Toast.LENGTH_LONG).show();}
            }
        }
    }
    @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onPause(){CookieManager.getInstance().flush();super.onPause();}
    @Override protected void onDestroy(){if(port!=null)port.close();if(picker!=null)picker.onReceiveValue(null);web.destroy();super.onDestroy();}
}
