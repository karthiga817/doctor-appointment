import { WebSocket, WebSocketServer } from "ws";
import type { Server } from "http";

interface WebSocketMessage {
  type: string;
  payload: any;
}

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    console.log("New WebSocket connection established");

    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString()) as WebSocketMessage;
        // Handle incoming messages if needed
        console.log("Received message:", message);
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    });

    ws.on("close", () => {
      console.log("WebSocket connection closed");
    });

    // Send a welcome message
    ws.send(JSON.stringify({ type: "connection_established", payload: { timestamp: Date.now() } }));
  });

  return {
    broadcast: (type: string, payload: any) => {
      const message = JSON.stringify({ type, payload });
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    }
  };
}

// Singleton instance to be used in routes
export let wsBroadcaster: { broadcast: (type: string, payload: any) => void } | null = null;

export function setWsBroadcaster(broadcaster: { broadcast: (type: string, payload: any) => void }) {
  wsBroadcaster = broadcaster;
}
