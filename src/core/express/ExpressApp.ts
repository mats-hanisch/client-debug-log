import path from 'node:path';
import { createServer, Server as HttpServer } from 'node:http';


import express, { type Express } from 'express';
import cors from 'cors';


import { type LogEntry, LogLevel } from 'client-debug-log-shared';


import type { IChannel } from '../common/IChannel.js';
import { WebChannel } from '../channels/WebChannel.js';


export class ExpressApp {
    // --- properties ---
    private readonly app: Express;
    private readonly server: HttpServer;
    private readonly channels: IChannel[];
    
    // --- constructor ---
    public constructor(channels: IChannel[]) {
        // --- set channels ---
        this.channels = channels;
        
        /////////////////
        ///  Express  ///
        /////////////////
        
        this.app = express();
        this.registerMiddleware();
        this.registerRoutes();
        
        // --- create http server ---
        this.server = createServer(this.app);
    }
    
    // --- public methods ---
    
    public getExpressApp(): Express {
        return this.app;
    }
    
    public getHttpServer(): HttpServer {
        return this.server;
    }
    
    public listen(port: number): void {
        this.server.listen(port);
    }
    
    // --- private methods ---
    
    private registerMiddleware(): void {
        this.app.use(express.json());
        
        this.app.use(cors());
        
        this.app.use(express.static(path.resolve(__dirname, '../public')));
        this.app.use(express.static(path.resolve(__dirname, './web')));
    }
    
    private registerRoutes(): void {
        // GET /
        this.app.get('/', async (_req, res) => {
            try {
                if (this.channels.find(channel => channel instanceof WebChannel) === undefined) {
                    res.sendFile(path.resolve(__dirname, '../views/no-web-channel.html'), err => {
                        if (err) {
                            res.status(500).json({
                                message: 'Error occured while sending html file.',
                                error: err
                            });
                        }
                    });

                    return;
                }

                res.sendFile(path.resolve(__dirname, '../views/logs.html'), err => {
                    if (err) {
                        res.status(500).json({ message: 'Error occured while sending html file.', });
                    }
                });
            } catch {
                res.status(500).json({ message: 'Error occurred while processing request.' });
            }
        });
        
        // POST /refresh
        this.app.post('/refresh', (_req, res) => {
            try {
                this.channels.forEach(channel => channel.refresh());

                res.status(200).json({ message: 'Refresh successful' });
            } catch {
                res.status(500).json({ message: 'Error occurred while processing refresh request.' });
            }
        });
        
        // POST /log
        this.app.post('/log', (req, res) => {
            try {
                const result: LogEntry | string = this.validateLogEntryBody(req.body);
                
                if (typeof result === 'string') {
                    const errroMsg: string = `Invalid request body: ${result}`;

                    res.status(400).json({ message: errroMsg });

                    return;
                }

                this.channels.forEach((channel: IChannel) => {
                    channel.log(result);
                });

                res.status(200).json({ message: 'Log successful' });
            } catch {
                res.status(500).json({ message: 'Error occurred while processing log request.' });
            }
        });
    }
    
    // returns the validated log entry or an error msg
    private validateLogEntryBody(body: unknown): LogEntry | string {
        // --- validate body value itself ---
        
        if (!body || typeof body !== 'object') {
            return `Expected an object, got ${typeof body}`;
        }
        
        if (Array.isArray(body)) {
            return `Expected an object, got array`;
        }
        
        // --- validate body properties ---
        
        const { level, timestamp, msg } = body as { [K in keyof LogEntry]?: unknown; };
        
        if (typeof level !== 'string' || !Object.values(LogLevel).includes(level as LogLevel)) {
            return `Property 'level' must be a valid log level (got ${level})`;
        }
        
        if (typeof timestamp !== 'string') {
            return `Property 'timestamp' must be a string, got ${typeof timestamp}: ${timestamp}`;
        }
        
        if (typeof msg !== 'string') {
            return `Property 'msg' must be a string, got ${typeof msg}: ${msg}`;
        }
        
        return {
            level: level as LogLevel,
            timestamp,
            msg
        };
    }
}
