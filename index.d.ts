export interface NodeSocketClientOptions {
  host?: string;
  port?: number;
}

export type EventType = 'connect' | 'message' | 'disconnect' | 'error';

export interface NodeSocketClientEvents {
  connect: () => void;
  message: (message: string) => void;
  disconnect: () => void;
  error: (error: Error) => void;
}

declare class NodeSocketClient {
  constructor(host?: string, port?: number);
  
  connect(): Promise<void>;
  send(message: string): boolean;
  disconnect(): void;
  on<T extends EventType>(event: T, callback: NodeSocketClientEvents[T]): void;
  emit<T extends EventType>(event: T, data?: any): void;
  isConnected(): boolean;
}

export default NodeSocketClient;