package mx.estudio.dibujo;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.*;
import java.util.HashMap;
import java.util.Map;

/** Lo único que la página puede pedirle al teléfono: guardar un archivo que tú descargas. */
class Puente {
    static final String CARPETA = "Estudio de dibujo";
    static class Archivo { OutputStream o; Uri u; File f; String mime; }
    final Principal p;
    final Map<String, Archivo> abiertos = new HashMap<String, Archivo>();
    int n = 0;

    Puente(Principal p) { this.p = p; }

    @JavascriptInterface public synchronized String abre(String nombre, String mime) {
        try {
            nombre = nombre.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", " ").trim();
            if (nombre.isEmpty() || nombre.startsWith(".")) nombre = "dibujo" + nombre;
            Archivo a = new Archivo();
            a.mime = mime;
            boolean img = mime.startsWith("image/"), vid = mime.startsWith("video/");
            String dir = img ? Environment.DIRECTORY_PICTURES : vid ? Environment.DIRECTORY_MOVIES : Environment.DIRECTORY_DOWNLOADS;
            if (Build.VERSION.SDK_INT >= 29) {
                ContentValues v = new ContentValues();
                v.put("_display_name", nombre); v.put("mime_type", mime); v.put("relative_path", dir + "/" + CARPETA); v.put("is_pending", 1);
                ContentResolver r = p.getContentResolver();
                a.u = r.insert(Uri.parse("content://media/external/" + (img ? "images/media" : vid ? "video/media" : "downloads")), v);
                if (a.u == null) return "";
                a.o = r.openOutputStream(a.u);
            } else {
                File d = new File(Environment.getExternalStoragePublicDirectory(dir), CARPETA);
                d.mkdirs();
                int k = nombre.lastIndexOf('.'); String x = k > 0 ? nombre.substring(0, k) : nombre, e = k > 0 ? nombre.substring(k) : "";
                a.f = new File(d, nombre);
                for (int i = 2; a.f.exists(); i++) a.f = new File(d, x + " " + i + e);
                a.o = new FileOutputStream(a.f);
            }
            String id = "a" + (++n);
            abiertos.put(id, a);
            return id;
        } catch (Exception e) { return ""; }
    }

    @JavascriptInterface public synchronized boolean parte(String id, String b64) {
        Archivo a = abiertos.get(id);
        if (a == null) return false;
        try { a.o.write(Base64.decode(b64, Base64.DEFAULT)); return true; } catch (Exception e) { tira(id, a); return false; }
    }

    @JavascriptInterface public synchronized boolean cierra(String id) {
        Archivo a = abiertos.remove(id);
        if (a == null) return false;
        try {
            a.o.close();
            if (a.u != null) { ContentValues v = new ContentValues(); v.put("is_pending", 0); p.getContentResolver().update(a.u, v, null, null); }
            else MediaScannerConnection.scanFile(p, new String[]{a.f.getPath()}, new String[]{a.mime}, null);
            return true;
        } catch (Exception e) { return false; }
    }

    private void tira(String id, Archivo a) {
        abiertos.remove(id);
        try { a.o.close(); } catch (Exception e) { }
        try { if (a.u != null) p.getContentResolver().delete(a.u, null, null); else a.f.delete(); } catch (Exception e) { }
    }

    @JavascriptInterface public void listo(int v) { p.act.listo(v); }
    /** La versión más nueva que ya está en el teléfono. */
    @JavascriptInterface public int actual() { return p.act.actual(); }
    @JavascriptInterface public void buscar() { p.act.buscar(true); }
}
