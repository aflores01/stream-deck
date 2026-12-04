import type { WebSocket } from 'ws';
import type { ClientMessage, ServerMessage, ControlState } from '@stream-deck/shared';
import { WS_EVENT } from '@stream-deck/shared';

type MessageHandler = (message: ClientMessage, ws: WebSocket) => void;

class ConnectionManager {
  private connections = new Set<WebSocket>();
  private handler: MessageHandler | null = null;

  addConnection(ws: WebSocket): void {
    this.connections.add(ws);
    console.log(`[WS] Client connected (${this.connections.size} total)`);

    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString()) as ClientMessage;
        if (this.handler) {
          this.handler(message, ws);
        }
      } catch (err) {
        console.error('[WS] Failed to parse message:', err);
      }
    });

    ws.on('close', () => {
      this.connections.delete(ws);
      console.log(`[WS] Client disconnected (${this.connections.size} total)`);
    });

    ws.on('error', (err) => {
      console.error('[WS] Connection error:', err);
      this.connections.delete(ws);
    });
  }

  setHandler(handler: MessageHandler): void {
    this.handler = handler;
  }

  send(ws: WebSocket, message: ServerMessage): void {
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  broadcast(message: ServerMessage): void {
    const data = JSON.stringify(message);
    for (const ws of this.connections) {
      if (ws.readyState === ws.OPEN) {
        ws.send(data);
      }
    }
  }

  broadcastStateUpdate(controlId: string, state: ControlState): void {
    this.broadcast({ type: 'state:update', controlId, state });
  }

  getConnectionCount(): number {
    return this.connections.size;
  }
}

export const connectionManager = new ConnectionManager();
