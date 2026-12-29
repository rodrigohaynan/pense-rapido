package br.com.cotidiana.penserapido;

import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

/** Servidor HTTP mínimo: entrega o jogo e as salas. */
final class LocalServer {
    static final int PORT=8799;
    interface Assets{byte[] read(String path)throws IOException;}
    interface Rooms{String call(String json)throws Exception;}
    interface Ips{List<String> list();}
    private static final String APP="http://127.0.0.1:"+PORT;
    private static final Set<String> FILES=new HashSet<>(Arrays.asList("/","/index.html","/manifest.webmanifest","/icon-192.png","/icon-512.png","/convite.jpg"));
    private final Assets assets;private final Rooms rooms;private final Ips ips;
    private final ServerSocket listener;
    private final ThreadPoolExecutor workers=new ThreadPoolExecutor(40,40,30,TimeUnit.SECONDS,new ArrayBlockingQueue<>(96));
    private volatile boolean running=true,open;


    LocalServer(Assets a,Rooms r,Ips i)throws IOException{assets=a;rooms=r;ips=i;workers.allowCoreThreadTimeOut(true);listener=new ServerSocket();listener.setReuseAddress(true);listener.bind(new InetSocketAddress("0.0.0.0",PORT),50);}
    /** Sem sala local criada, só o próprio aparelho é atendido. */
    void setOpen(boolean on){open=on;}
    void start(){Thread t=new Thread(()->{while(running){try{Socket s=listener.accept();if(!open&&!s.getInetAddress().isLoopbackAddress()){s.close();continue;}try{workers.execute(()->serve(s));}catch(RejectedExecutionException e){s.close();}}catch(IOException e){if(!running)return;}}},"pense-http");t.setDaemon(true);t.start();}
    void close(){running=false;try{listener.close();}catch(IOException ignored){}workers.shutdownNow();}

    static boolean isGame(String ip){
        try(Socket s=new Socket()){s.connect(new InetSocketAddress(ip,PORT),700);s.setSoTimeout(2500);byte[] b="{\"action\":\"ping\"}".getBytes(StandardCharsets.UTF_8);
            s.getOutputStream().write(("POST /api HTTP/1.1\r\nHost: "+ip+":"+PORT+"\r\nContent-Type: application/json\r\nContent-Length: "+b.length+"\r\nConnection: close\r\n\r\n").getBytes(StandardCharsets.US_ASCII));s.getOutputStream().write(b);
            ByteArrayOutputStream o=new ByteArrayOutputStream();byte[] q=new byte[1024];int n;while(o.size()<4096&&(n=s.getInputStream().read(q))>0)o.write(q,0,n);return o.toString("UTF-8").contains("pense-rapido");
        }catch(IOException e){return false;}
    }
    private static String line(InputStream in)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();int c;while((c=in.read())!=-1&&c!='\n'){if(b.size()>=8192)throw new IOException("linha longa");if(c!='\r')b.write(c);}return c==-1&&b.size()==0?null:b.toString("ISO-8859-1");}
    private void serve(Socket socket){
        try(Socket s=socket){
            s.setTcpNoDelay(true);s.setSoTimeout(12000);InputStream in=new BufferedInputStream(s.getInputStream());OutputStream out=new BufferedOutputStream(s.getOutputStream(),16384);
            while(running){
                String first=line(in);if(first==null)return;if(first.isEmpty())continue;String[] req=first.split(" ");if(req.length!=3)return;
                Map<String,String> h=new HashMap<>();for(int i=0;;i++){String l=line(in);if(l==null||i>50)return;if(l.isEmpty())break;int k=l.indexOf(':');if(k>0)h.put(l.substring(0,k).toLowerCase(Locale.ROOT),l.substring(k+1).trim());}
                boolean keep=!"close".equalsIgnoreCase(h.getOrDefault("connection",""));String host=h.getOrDefault("host",""),origin=h.get("origin"),path=req[1].split("\\?",2)[0];
                // Só endereços numéricos: impede que um site qualquer aponte um domínio para este celular.
                if(!host.matches("(localhost|[0-9.]+):"+PORT)){send(out,403,"text/plain","Proibido".getBytes(StandardCharsets.UTF_8),null,false);return;}
                String cors=APP.equals(origin)?origin:null;if(origin!=null&&cors==null&&!origin.equals("http://"+host)){send(out,403,"text/plain","Origem".getBytes(StandardCharsets.UTF_8),null,false);return;}
                if("/api".equals(path)){
                    if("OPTIONS".equals(req[0])){send(out,204,"text/plain",new byte[0],cors,keep);if(!keep)return;continue;}
                    int n;try{n=Integer.parseInt(h.getOrDefault("content-length","-1"));}catch(NumberFormatException e){n=-1;}
                    if(!"POST".equals(req[0])||n<0||n>32768){send(out,400,"text/plain","Pedido inválido".getBytes(StandardCharsets.UTF_8),cors,false);return;}
                    byte[] b=new byte[n];int i=0;while(i<n){int g=in.read(b,i,n-i);if(g<0)return;i+=g;}
                    int status=200;String body;try{JSONObject r=api(new String(b,StandardCharsets.UTF_8));status=r.getInt("status");body=r.get("body").toString();}catch(Exception e){status=503;body="{\"error\":\"Celular ocupado. Tente de novo.\"}";}
                    send(out,status,"application/json; charset=utf-8",body.getBytes(StandardCharsets.UTF_8),cors,keep);
                }else if("GET".equals(req[0])&&FILES.contains(path)){String f="/".equals(path)?"index.html":path.substring(1);send(out,200,f.endsWith("html")?"text/html; charset=utf-8":f.endsWith("png")?"image/png":f.endsWith("jpg")?"image/jpeg":"application/manifest+json",assets.read("web/"+f),null,keep);}
                else send(out,404,"text/plain","Não encontrado".getBytes(StandardCharsets.UTF_8),null,keep);
                if(!keep)return;
            }
        }catch(Exception ignored){}
    }
    private static void send(OutputStream out,int status,String type,byte[] data,String cors,boolean keep)throws IOException{
        out.write(("HTTP/1.1 "+status+(status<300?" OK":" Erro")+"\r\nContent-Type: "+type+"\r\nContent-Length: "+data.length+"\r\nConnection: "+(keep?"keep-alive":"close")+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\n"+(cors==null?"":"Access-Control-Allow-Origin: "+cors+"\r\nAccess-Control-Allow-Headers: Content-Type\r\nAccess-Control-Allow-Methods: POST\r\nAccess-Control-Allow-Private-Network: true\r\nAccess-Control-Max-Age: 600\r\nVary: Origin\r\n")+"\r\n").getBytes(StandardCharsets.ISO_8859_1));
        out.write(data);out.flush();
    }
    private JSONObject api(String raw)throws Exception{
        JSONObject b=new JSONObject(raw);String a=b.optString("action");
        JSONObject r=new JSONObject(rooms.call(raw));
        if(r.getInt("status")!=200)return r;JSONObject body=r.getJSONObject("body");
        if("ping".equals(a)){JSONArray l=new JSONArray();for(String ip:ips.list())l.put("http://"+ip+":"+PORT);body.put("enderecos",l);}
        return r;
    }
}
