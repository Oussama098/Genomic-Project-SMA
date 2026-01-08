package genomic.project.sma.utils;

import org.java_websocket.server.WebSocketServer;
import org.java_websocket.WebSocket;
import org.java_websocket.handshake.ClientHandshake;
import java.net.InetSocketAddress;

public class DashboardServer extends WebSocketServer {

    public DashboardServer(int port) {
        super(new InetSocketAddress(port));
    }

    @Override
    public void onOpen(WebSocket conn, ClientHandshake handshake) {
        System.out.println("✅ Frontend Side Connected: " + conn.getRemoteSocketAddress());
    }

    @Override
    public void onClose(WebSocket conn, int code, String reason, boolean remote) {
        System.out.println("❌ Frontend Side Disconnected");
    }

    @Override
    public void onMessage(WebSocket conn, String message) {
        // We can ignore messages from React for now
    }

    @Override
    public void onError(WebSocket conn, Exception ex) {
        ex.printStackTrace();
    }

    @Override
    public void onStart() {
        System.out.println("🚀 Dashboard Server started on port " + getPort());
    }
    
    // Helper method to broadcast JSON to all connected clients
    public void broadcastUpdate(String json) {
        broadcast(json);
    }
}