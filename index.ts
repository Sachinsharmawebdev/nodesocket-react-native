import TcpSocket from 'react-native-tcp-socket';

type EventType = 'connect' | 'message' | 'disconnect' | 'error';

interface NodeSocketClientEvents {
  connect: () => void;
  message: (message: string) => void;
  disconnect: () => void;
  error: (error: Error) => void;
}

class NodeSocketClient {
  private host: string;
  private port: number;
  private socket: any = null;
  private connected: boolean = false;
  private buffer: string = '';
  private listeners: { [K in EventType]?: NodeSocketClientEvents[K][] } = {};
  
  constructor(host: string = 'localhost', port: number = 3000) {
    this.host = host;
    this.port = port;
  }
  
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = TcpSocket.createConnection({
        port: this.port,
        host: this.host
      }, () => {
        this.connected = true;
        this.emit('connect');
        resolve();
      });
      
      this.socket.on('data', (data: Buffer) => {
        this.buffer += data.toString();
        let lines = this.buffer.split('\\n');
        this.buffer = lines.pop() || '';
        
        for (const line of lines) {
          const message = line.trim();
          if (message) {
            this.emit('message', message);
          }
        }
      });
      
      this.socket.on('close', () => {
        this.connected = false;
        this.emit('disconnect');
      });
      
      this.socket.on('error', (err: Error) => {
        this.emit('error', err);
        reject(err);
      });
    });
  }
  
  send(message: string): boolean {
    if (this.socket && this.connected) {
      this.socket.write(message + '\\n');
      return true;
    }
    return false;
  }
  
  disconnect(): void {
    if (this.socket) {
      this.socket.destroy();
    }
  }
  
  on<T extends EventType>(event: T, callback: NodeSocketClientEvents[T]): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    (this.listeners[event] as any[]).push(callback);
  }
  
  emit<T extends EventType>(event: T, data?: any): void {
    if (this.listeners[event]) {
      (this.listeners[event] as any[]).forEach(callback => callback(data));
    }
  }
  
  isConnected(): boolean {
    return this.connected;
  }
}

export default NodeSocketClient;