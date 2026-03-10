import io from 'socket.io-client';
import type { Socket } from 'socket.io-client';
import type { ServerToClientEvents, ClientToServerEvents, LogEntry } from 'client-debug-log-shared';


export class SocketClient {
    private socket: Socket<ServerToClientEvents, ClientToServerEvents>;
    
    constructor() {
        this.socket = io();
    }
    
    public onRefresh(callback: () => void): void {
        this.socket.on('refresh', callback);
    }
    
    public onLog(callback: (entry: LogEntry) => void): void {
        this.socket.on('log', callback);
    }
}
