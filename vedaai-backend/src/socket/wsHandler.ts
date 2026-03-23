import { WebSocketServer, WebSocket } from "ws";
import { IncomingMessage } from "http";
import { WsEvent } from "../types";
import { createRedisConnection } from "../config/redis";

// Map of assignmentId → Set of connected clients
const subscribers = new Map<string, Set<WebSocket>>();

const REDIS_CHANNEL = "ws-notifications";
const pubClient = createRedisConnection();
const subClient = createRedisConnection();

// Initialize Redis Subscriber
subClient.subscribe(REDIS_CHANNEL).catch(err => console.error("❌ Redis sub error:", err));

subClient.on("message", (channel, message) => {
  if (channel !== REDIS_CHANNEL) return;
  try {
    const event: WsEvent = JSON.parse(message);
    broadcastLocally(event.assignmentId, event);
  } catch (err) {
    console.error("❌ Failed to broadcast Redis message:", err);
  }
});

export function setupWebSocket(wss: WebSocketServer): void {
  wss.on("connection", (ws: WebSocket, req: IncomingMessage) => {
    try {
      const url = new URL(req.url || "", "http://localhost");
      const assignmentId = url.searchParams.get("assignmentId");

      if (!assignmentId) {
        console.warn("⚠️ WS connection attempt without assignmentId");
        ws.close(1008, "Missing assignmentId");
        return;
      }

      // Subscribe this client to the assignment
      if (!subscribers.has(assignmentId)) {
        subscribers.set(assignmentId, new Set());
      }
      subscribers.get(assignmentId)!.add(ws);

      console.log(`🔌 WS client connected for assignment: ${assignmentId}`);

      ws.on("close", () => {
        const clients = subscribers.get(assignmentId);
        if (clients) {
          clients.delete(ws);
          if (clients.size === 0) subscribers.delete(assignmentId);
        }
        console.log(`🔌 WS client disconnected from assignment: ${assignmentId}`);
      });

      // Send initial ack
      safeSend(ws, { type: "assignment:queued", assignmentId });
    } catch (err) {
      console.error("❌ WS connection initialization error:", err);
      ws.close(1011, "Internal server error");
    }
  });
}

// Internal function to only send to local clients in this process
function broadcastLocally(assignmentId: string, event: WsEvent): void {
  const clients = subscribers.get(assignmentId);
  if (!clients || clients.size === 0) return;

  const message = JSON.stringify(event);
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }

  console.log(
    `📡 [Local] WS emit [${event.type}] → ${assignmentId} (${clients.size} client(s))`
  );
}

// Public function: Publishes to Redis so ALL backend instances pick it up
export function emitToAssignment(assignmentId: string, event: WsEvent): void {
  const message = JSON.stringify(event);
  pubClient.publish(REDIS_CHANNEL, message).catch(err => 
    console.error(`❌ Redis publish error for ${assignmentId}:`, err)
  );
  
  // Also broadcast to any clients connected to THIS instance immediately
  broadcastLocally(assignmentId, event);
}

function safeSend(ws: WebSocket, data: unknown): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}
