import { Server as HttpServer } from 'http';


import { Server as SocketIOServer } from 'socket.io';

import open from 'open';


import type {
    LogEntry,
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
} from 'client-debug-log-shared';


import type { IChannel } from '../common/IChannel.js';
import type { LoggingSession } from '../common/LoggingSession.js';


export class WebChannel implements IChannel {
    // --- properties ---
    private socketServer!: SocketServer;
    private port!: number;
    
    // --- constructor ---
    public constructor() {
        // socketServer will be initialized in init() method, since it needs the Express app instance to be created first
    }
    
    // --- public methods ---
    
    public init(httpServer: HttpServer, port: number): void {
        this.socketServer = new SocketServer(httpServer);
        this.port = port;
    }
    
    // --- IChannel implementation ---
    
    public refresh(): void {
        this.socketServer.sendRefresh();
    }
    
    public log(entry: LogEntry): void {
        this.socketServer.sendLog(entry);
    }
    
    public run(): LoggingSession {
        // set up a promise that resolves when the first client connects to the SocketServer
        let resolveReady: () => void;
        
        const readyPromise = new Promise<void>((resolve) => {
            resolveReady = resolve;
        });
        
        // handle first client connection to resolve ready promise
        this.socketServer.onConnection(() => {
            // resolve ready promise on first client connection
            resolveReady();
        });
        
        // open the web interface using the default browser
        open(`http://localhost:${this.port}`);
        
        return {
            // ready promise resolves when the first client connects to the SocketServer
            ready: async () => readyPromise
        };
    }
}


// --- helper classes ---


type OnConnectionCallback = () => void;


export class SocketServer {
    // --- properties ---
    private io: SocketIOServer<
        ClientToServerEvents,
        ServerToClientEvents,
        InterServerEvents,
        SocketData
    >;
    private onConnectionCallbacks: OnConnectionCallback[] = [];
    
    // --- constructor ---
    public constructor(httpServer: HttpServer) {
        // create io
        this.io = new SocketIOServer(httpServer, {
            cors: { origin: '*' },
        });
        
        // set connection callbacks
        this.onConnectionCallbacks = [];
        
        // handle connection events
        this.io.on('connection', (_socket) => {
            // call all registered connection callbacks
            this.onConnectionCallbacks.forEach((callback) => callback());
        });
    }
    
    // --- public methods ---
    
    public onConnection(callback: OnConnectionCallback): void {
        this.onConnectionCallbacks.push(callback);
    }
    
    public sendRefresh(): void {
        this.io.emit('refresh');
    }
    
    public sendLog(entry: LogEntry): void {
        this.io.emit('log', entry);
    }
}
