package br.com.cotidiana.penserapido;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.*;
import android.net.wifi.*;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/** Abre o jogo de dentro do aparelho e, se alguém criar uma sala, serve a partida na rede Wi-Fi. */
public final class MainActivity extends Activity {
    private static final int PERMISSION=42;
    private static final String HOME="http://127.0.0.1:"+LocalServer.PORT;
    private final Handler ui=new Handler(Looper.getMainLooper());
    private WebView game,engine;
    private FrameLayout root;
    private volatile boolean engineReady;
    private boolean destroyed,asking;
    private LocalServer server;
    private ConnectivityManager connectivity;
    private WifiManager.LocalOnlyHotspotReservation hotspot;
    private TextToSpeech voice;
    private volatile boolean voiceReady;

    @Override public void onCreate(Bundle saved){
        super.onCreate(null);
        connectivity=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if(Build.VERSION.SDK_INT>=28)getWindow().getAttributes().layoutInDisplayCutoutMode=WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        root=new FrameLayout(this);root.setBackgroundColor(0xffffcb1f);setContentView(root);bars(false);
        root.setOnApplyWindowInsetsListener((v,i)->{
            if(Build.VERSION.SDK_INT>=30){android.graphics.Insets b=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());v.setPadding(b.left,b.top,b.right,b.bottom);}
            else v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i;
        });
        try{voice=new TextToSpeech(this,s->{if(s==TextToSpeech.SUCCESS&&voice!=null){int r=voice.setLanguage(new Locale("pt","BR"));voice.setSpeechRate(1.1f);voiceReady=r>=0;}});}catch(Exception ignored){}
        startEngine();
    }
    private WebView web(){
        WebView w=new WebView(this);WebSettings s=w.getSettings();
        s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(false);s.setTextZoom(100);
        w.setBackgroundColor(0xffffcb1f);w.setOverScrollMode(View.OVER_SCROLL_NEVER);w.setVerticalScrollBarEnabled(false);return w;
    }
    private void startEngine(){
        try{
            engine=web();
            engine.setWebViewClient(new WebViewClient(){
                @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
                @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){restart();return true;}
                @Override public void onPageFinished(WebView v,String u){
                    if(destroyed||server!=null)return;engineReady=true;
                    try{server=new LocalServer(MainActivity.this::asset,MainActivity.this::dispatch,MainActivity.this::addresses);server.start();openGame();}
                    catch(IOException e){fail("Não foi possível abrir o jogo. Feche outros aplicativos e tente de novo.");}
                }
            });
            engine.loadDataWithBaseURL("https://pense-salas.invalid/",new String(asset("engine.html"),StandardCharsets.UTF_8),"text/html","UTF-8",null);
        }catch(IOException e){fail("Arquivos do jogo não encontrados. Instale de novo.");}
    }
    private void openGame(){
        game=web();game.addJavascriptInterface(new Bridge(),"PenseApp");game.setWebChromeClient(new WebChromeClient());
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !r.getUrl().toString().startsWith(HOME+"/");}
            @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){restart();return true;}
        });
        root.addView(game,new FrameLayout.LayoutParams(-1,-1));game.loadUrl(HOME+"/");
    }
    private void restart(){if(!destroyed)ui.post(()->{if(!destroyed)recreate();});}
    private void fail(String m){new android.app.AlertDialog.Builder(this).setMessage(m).setPositiveButton("Fechar",(d,w)->finish()).show();}
    private void js(String code){ui.post(()->{if(game!=null&&!destroyed)game.evaluateJavascript(code,null);});}
    private byte[] asset(String path)throws IOException{try(InputStream in=getAssets().open(path)){ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] b=new byte[8192];int n;while((n=in.read(b))>0)o.write(b,0,n);return o.toByteArray();}}
    private String dispatch(String raw)throws Exception{
        CompletableFuture<String> f=new CompletableFuture<>();
        ui.post(()->{if(!engineReady||engine==null){f.completeExceptionally(new IOException());return;}
            String q=JSONObject.quote(raw).replace("\u2028","\\u2028").replace("\u2029","\\u2029");
            engine.evaluateJavascript("nativeDispatch("+q+")",r->{try{f.complete((String)new JSONTokener(r).nextValue());}catch(Exception e){f.completeExceptionally(e);}});});
        return f.get(4,TimeUnit.SECONDS);
    }

    // ---------- tela ----------
    /** As barras do sistema acompanham a tela: amarelas nos menus, escuras na partida. */
    @SuppressWarnings("deprecation") private void bars(boolean dark){
        int c=dark?0xff101a3e:0xffffcb1f;root.setBackgroundColor(c);getWindow().setStatusBarColor(c);getWindow().setNavigationBarColor(c);
        if(Build.VERSION.SDK_INT>=30){WindowInsetsController w=getWindow().getInsetsController();int m=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS|WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;if(w!=null)w.setSystemBarsAppearance(dark?0:m,m);}
        else root.setSystemUiVisibility(dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }
    @SuppressWarnings("deprecation") @Override public void onBackPressed(){
        if(game==null){finish();return;}
        game.evaluateJavascript("typeof PENSE==='object'&&PENSE.voltar()",r->{if(!"true".equals(r))finish();});
    }
    @Override protected void onDestroy(){
        destroyed=true;if(server!=null)server.close();closeHotspot();if(connectivity!=null)connectivity.bindProcessToNetwork(null);
        if(game!=null)game.destroy();if(engine!=null)engine.destroy();if(voice!=null)voice.shutdown();super.onDestroy();
    }

    // ---------- rede ----------
    private List<String> addresses(){
        List<String[]> l=new ArrayList<>();
        try{Enumeration<NetworkInterface> all=NetworkInterface.getNetworkInterfaces();while(all!=null&&all.hasMoreElements()){NetworkInterface n=all.nextElement();if(!n.isUp()||n.isLoopback())continue;
            String k=n.getName().toLowerCase(Locale.ROOT);if(k.startsWith("rmnet")||k.startsWith("ccmni")||k.startsWith("tun")||k.startsWith("ppp")||k.startsWith("v4-"))continue;
            Enumeration<InetAddress> a=n.getInetAddresses();while(a.hasMoreElements()){InetAddress x=a.nextElement();if(x instanceof Inet4Address&&x.isSiteLocalAddress())l.add(new String[]{k.contains("ap")||k.contains("swlan")||k.equals("wlan1")?"0":k.contains("wlan")?"1":"2",x.getHostAddress()});}}}catch(Exception ignored){}
        l.sort((a,b)->a[0].compareTo(b[0]));LinkedHashSet<String> r=new LinkedHashSet<>();for(String[] x:l)r.add(x[1]);return new ArrayList<>(r);
    }
    // Um Wi-Fi sem internet costuma ser ignorado pelo Android; aqui o jogo insiste nele.
    @SuppressWarnings("deprecation") private Network wifi(){for(Network n:connectivity.getAllNetworks()){NetworkCapabilities c=connectivity.getNetworkCapabilities(n);if(c!=null&&c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI))return n;}return null;}
    private String gateway(){try{int g=((WifiManager)getApplicationContext().getSystemService(WIFI_SERVICE)).getDhcpInfo().gateway;return g==0?"":(g&255)+"."+(g>>8&255)+"."+(g>>16&255)+"."+(g>>24&255);}catch(Exception e){return "";}}
    private void search(){
        Network net=wifi();if(net!=null)connectivity.bindProcessToNetwork(net);
        LinkedHashSet<String> todo=new LinkedHashSet<>();String gw=gateway();if(!gw.isEmpty())todo.add(gw);List<String> mine=addresses();
        for(String ip:mine){String p=ip.substring(0,ip.lastIndexOf('.')+1);for(int i=1;i<255;i++)todo.add(p+i);if(todo.size()>520)break;}
        todo.removeAll(mine);List<String> found=Collections.synchronizedList(new ArrayList<>());
        ExecutorService ex=Executors.newFixedThreadPool(48);for(String ip:todo)ex.execute(()->{if(LocalServer.isGame(ip))found.add(ip);});
        ex.shutdown();try{ex.awaitTermination(7,TimeUnit.SECONDS);}catch(InterruptedException ignored){}ex.shutdownNow();
        js("onAchados("+new JSONArray(new ArrayList<>(found))+")");
    }
    private void network(String name,String pass,String error){try{JSONObject o=new JSONObject();if(error!=null)o.put("erro",error);else{o.put("nome",name);o.put("senha",pass==null?"":pass);}js("onRede("+o+")");}catch(JSONException ignored){}}
    private String permission(){return Build.VERSION.SDK_INT>=33?"android.permission.NEARBY_WIFI_DEVICES":Manifest.permission.ACCESS_FINE_LOCATION;}
    private static final String MANUAL="Este celular não deixou criar a rede. Ligue o roteador Wi-Fi nas configurações dele e conecte os outros.";
    @SuppressWarnings("deprecation") private void announce(WifiManager.LocalOnlyHotspotReservation r){
        if(Build.VERSION.SDK_INT>=30){SoftApConfiguration c=r.getSoftApConfiguration();network(c.getSsid(),c.getPassphrase(),null);}
        else{WifiConfiguration c=r.getWifiConfiguration();if(c!=null)network(c.SSID,c.preSharedKey,null);}
    }
    private void openHotspot(){
        if(hotspot!=null){announce(hotspot);return;}if(asking)return;
        if(checkSelfPermission(permission())!=PackageManager.PERMISSION_GRANTED){requestPermissions(new String[]{permission()},PERMISSION);return;}
        try{asking=true;((WifiManager)getApplicationContext().getSystemService(WIFI_SERVICE)).startLocalOnlyHotspot(new WifiManager.LocalOnlyHotspotCallback(){
            @Override public void onStarted(WifiManager.LocalOnlyHotspotReservation r){asking=false;if(destroyed){r.close();return;}hotspot=r;announce(r);}
            @Override public void onStopped(){asking=false;hotspot=null;network(null,null,"A rede foi desligada.");}
            @Override public void onFailed(int reason){asking=false;network(null,null,MANUAL);}
        },ui);}catch(Exception e){asking=false;network(null,null,MANUAL);}
    }
    @Override public void onRequestPermissionsResult(int q,String[] p,int[] r){super.onRequestPermissionsResult(q,p,r);if(q==PERMISSION){if(r.length>0&&r[0]==PackageManager.PERMISSION_GRANTED)openHotspot();else network(null,null,"Sem a permissão, use o mesmo Wi-Fi de casa ou ligue o roteador do celular nas configurações.");}}
    private void closeHotspot(){if(hotspot!=null){try{hotspot.close();}catch(Exception ignored){}hotspot=null;}}

    /** Funções que a página do jogo pode chamar. Só a página interna (127.0.0.1) recebe este objeto. */
    private final class Bridge {
        @JavascriptInterface public String enderecos(){return new JSONArray(addresses()).toString();}
        @JavascriptInterface public void hospedar(boolean on){if(server!=null)server.setOpen(on);}
        @JavascriptInterface public void internet(){connectivity.bindProcessToNetwork(null);}
        @JavascriptInterface public void rede(){ui.post(MainActivity.this::openHotspot);}
        @JavascriptInterface public void procurar(){new Thread(MainActivity.this::search).start();}
        @JavascriptInterface public void cor(boolean escuro){ui.post(()->{if(!destroyed)bars(escuro);});}
        @JavascriptInterface public void calar(){if(voiceReady)voice.stop();}
        @JavascriptInterface public void falar(String t){if(voiceReady&&t!=null&&t.length()<400)voice.speak(t,TextToSpeech.QUEUE_FLUSH,null,"pergunta");}
        @JavascriptInterface public void compartilhar(String t){ui.post(()->{Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,t);startActivity(Intent.createChooser(i,"Enviar para"));});}
    }
}
