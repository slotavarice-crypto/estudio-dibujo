package mx.estudio.dibujo;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.*;
import java.io.*;
import java.util.HashMap;
import java.util.Map;

/** Pantalla única: muestra la app, que vive dentro del APK y no necesita internet. */
public class Principal extends Activity {
    static final String HOST = "appassets.androidplatform.net", INICIO = "https://" + HOST + "/estudio/index.html";
    WebView web;
    ValueCallback<Uri[]> elegir;
    Actualizar act;
    long revisado = 0;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        act = new Actualizar(this);
        act.alArrancar();
        crear();
        if (Build.VERSION.SDK_INT <= 28 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, 7);
    }

    void crear() {
        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(-1, -1));
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) {
                /* en los cuadros de texto sí se permite, para poder pegar */
                WebView.HitTestResult h = web.getHitTestResult();
                return h == null || h.getType() != WebView.HitTestResult.EDIT_TEXT_TYPE;
            }
        });
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // para leer la foto o el respaldo que tú eliges
        s.setSupportZoom(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.addJavascriptInterface(new Puente(this), "EstudioApp");
        web.setWebViewClient(new Cliente());
        web.setWebChromeClient(new Ventanas());
        setContentView(web);
        web.loadUrl(INICIO);
    }

    class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            Map<String, String> h = new HashMap<String, String>();
            h.put("Cache-Control", "no-store");
            try {
                if ("/estudio/index.html".equals(u.getPath())) return new WebResourceResponse("text/html", "utf-8", 200, "OK", h, act.pagina());
            } catch (IOException e) { /* cae al 404 */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", h, new ByteArrayInputStream(new byte[0]));
        }
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost())) return false;
            /* cualquier otro enlace se abre en el navegador, nunca aquí dentro */
            if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { }
            return true;
        }
        /* si Android cierra el motor por falta de memoria, se vuelve a abrir desde lo guardado */
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v == web) { ((ViewGroup) web.getParent()).removeView(web); web.destroy(); crear(); }
            return true;
        }
    }

    class Ventanas extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (elegir != null) elegir.onReceiveValue(null);
            elegir = cb;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            String[] t = p.getAcceptTypes();
            i.setType(t != null && t.length > 0 && t[0] != null && t[0].startsWith("image/") ? "image/*" : "*/*");
            i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
            try { startActivityForResult(i, 5); } catch (Exception e) { elegir = null; return false; }
            return true;
        }
    }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        if (q != 5 || elegir == null) return;
        Uri[] u = null;
        if (r == RESULT_OK && d != null) {
            ClipData c = d.getClipData();
            if (c != null && c.getItemCount() > 0) { u = new Uri[c.getItemCount()]; for (int i = 0; i < u.length; i++) u[i] = c.getItemAt(i).getUri(); }
            else if (d.getData() != null) u = new Uri[]{d.getData()};
        }
        elegir.onReceiveValue(u);
        elegir = null;
    }

    /** Responde a “Buscar actualización”. */
    void contestar(final String r) {
        runOnUiThread(new Runnable() { @Override public void run() {
            if (web != null) web.evaluateJavascript("window.updR&&updR('" + r + "')", null);
        }});
    }

    /** Avisa a la página que ya se bajó una versión nueva. */
    void avisar(final int v) {
        runOnUiThread(new Runnable() { @Override public void run() {
            if (web != null) web.evaluateJavascript("window.hayNueva&&hayNueva(" + v + ")", null);
        }});
    }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        long t = System.currentTimeMillis();
        if (t - revisado > 60 * 1000L) { revisado = t; act.buscar(false); }
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(function(){try{return !!(window.atras&&atras())}catch(e){return false}})()", new ValueCallback<String>() {
            @Override public void onReceiveValue(String s) { if (!"true".equals(s)) moveTaskToBack(true); }
        });
    }
}
