import TcpSocket from 'react-native-tcp-socket';

class NodeSocketClient {
    constructor(host = 'localhost', port = 3000) {
        this.host = host;
        this.port = port;
        this.socket = null;
        this.connected = false;
        this.buffer = '';
        this.listeners = {};
    }
    
    connect() {
        return new Promise((resolve, reject) => {
            this.socket = TcpSocket.createConnection({
                port: this.port,
                host: this.host
            }, () => {
                this.connected = true;
                this.emit('connect');
                resolve();
            });
            
            this.socket.on('data', (data) => {
                this.buffer += data.toString();
                let lines = this.buffer.split('\\n');
                this.buffer = lines.pop();
                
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
            
            this.socket.on('error', (err) => {
                this.emit('error', err);
                reject(err);
            });
        });
    }
    
    send(message) {
        if (this.socket && this.connected) {
            this.socket.write(message + '\\n');
            return true;
        }
        return false;
    }
    
    disconnect() {
        if (this.socket) {
            this.socket.destroy();
        }
    }
    
    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    }
    
    emit(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => callback(data));
        }
    }
    
    isConnected() {
        return this.connected;
    }
}

export default NodeSocketClient;