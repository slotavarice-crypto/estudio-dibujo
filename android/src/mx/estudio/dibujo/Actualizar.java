package mx.estudio.dibujo;

import android.content.SharedPreferences;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import org.json.JSONObject;

/**
 * Trae la versión nueva de la app desde el repositorio público, solo lectura: no manda ningún dato.
 * La nueva se comprueba (tamaño y huella) antes de usarla, y si no arranca bien se regresa a la que venía en el APK.
 */
class Actualizar {
    static final String BASE = "https://raw.githubusercontent.com/slotavarice-crypto/estudio-dibujo/main/app/";
    static final int MAX = 12 * 1024 * 1024;
    final Principal p;
    final SharedPreferences s;
    final File web;
    int incluida = 0;
    volatile boolean ocupado = false, amano = false;
    volatile int corriendo = 0;   // la versión que está en pantalla

    Actualizar(Principal p) {
        this.p = p;
        s = p.getSharedPreferences("version", 0);
        web = new File(p.getFilesDir(), "index.html");
        try { incluida = Integer.parseInt(new String(leer(p.getAssets().open("version.txt"), 64), "UTF-8").trim()); } catch (Exception e) { }
    }

    /** Se llama antes de mostrar la página. */
    void alArrancar() {
        if (!web.exists()) return;
        int v = s.getInt("v", 0);
        if (v <= incluida) { quitar(0); return; }        // el APK ya trae una igual o más nueva
        int n = s.getInt("intentos", 0) + 1;
        if (n > 5) quitar(v); else s.edit().putInt("intentos", n).commit();
    }

    void quitar(int mala) { web.delete(); s.edit().putInt("v", 0).putInt("intentos", 0).putInt("mala", mala).commit(); }

    InputStream pagina() throws IOException { return web.exists() ? new FileInputStream(web) : p.getAssets().open("index.html"); }

    /** La página avisa que arrancó bien. */
    void listo(int v) { corriendo = v; s.edit().putInt("intentos", 0).apply(); }

    int actual() { return web.exists() ? s.getInt("v", 0) : incluida; }

    /** mano = la persona tocó “Buscar actualización”: siempre se le contesta algo. */
    void buscar(boolean mano) {
        if (mano) amano = true;
        if (ocupado) return;
        ocupado = true;
        new Thread(new Runnable() { @Override public void run() {
            String r = "sin";   // sin internet o repositorio vacío: se queda la que hay
            try { r = revisar(); } catch (Exception e) { } finally { ocupado = false; }
            boolean m = amano; amano = false;
            /* aunque ya se hubiera bajado antes, si la pantalla sigue con la vieja se vuelve a avisar */
            if (corriendo > 0 && actual() > corriendo) p.avisar(actual());
            else if (m) p.contestar(r);
        }}).start();
    }

    private String revisar() throws Exception {
        JSONObject j = new JSONObject(new String(bajar(BASE + "version.json?t=" + System.currentTimeMillis() / 60000, 4096), "UTF-8"));
        int v = j.getInt("v");
        if (v <= actual() || (v == s.getInt("mala", 0) && !amano)) return "igual";
        byte[] d = bajar(BASE + "index.html?v=" + v, MAX);
        if (d.length != j.getInt("tam") || !huella(d).equals(j.getString("sha256"))) return "luego";
        File t = new File(p.getFilesDir(), "nueva.tmp");
        FileOutputStream o = new FileOutputStream(t);
        try { o.write(d); o.getFD().sync(); } finally { o.close(); }
        if (!t.renameTo(web)) { t.delete(); return "luego"; }
        s.edit().putInt("v", v).putInt("intentos", 0).putInt("mala", 0).commit();
        p.avisar(v);
        return "lista";
    }

    static String huella(byte[] d) throws Exception {
        StringBuilder b = new StringBuilder();
        for (byte x : MessageDigest.getInstance("SHA-256").digest(d)) b.append(String.format("%02x", x & 255));
        return b.toString();
    }

    static byte[] bajar(String u, int max) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        c.setConnectTimeout(12000); c.setReadTimeout(30000); c.setUseCaches(false);
        try { if (c.getResponseCode() != 200) throw new IOException("http " + c.getResponseCode()); return leer(c.getInputStream(), max); }
        finally { c.disconnect(); }
    }

    static byte[] leer(InputStream i, int max) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536]; int n;
            while ((n = i.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("muy grande"); }
            return o.toByteArray();
        } finally { i.close(); }
    }
}
