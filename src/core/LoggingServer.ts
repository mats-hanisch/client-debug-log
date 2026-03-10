import type { IChannel } from './common/IChannel.js';
import type { LoggingSession } from './common/LoggingSession.js';

import { ExpressApp } from './express/ExpressApp.js';

import { WebChannel } from './channels/WebChannel.js';


export type LoggingServerConfig = {
    port: number;
    channels: IChannel[];
};


export class LoggingServer {
    // --- properties ---
    private readonly config: LoggingServerConfig;
    
    // --- constructor ---
    public constructor(config: LoggingServerConfig) {
        this.config = config;
    }
    
    // --- public API ---
    
    public run(): LoggingSession {
        const app: ExpressApp = new ExpressApp(this.config.channels);
        
        for (const channel of this.config.channels) {
            if (channel instanceof WebChannel) {
                // WebChannel needs to init its SocketServer with the express app instance
                channel.init(app.getHttpServer(), this.config.port);
            }
        }
        
        app.listen(this.config.port);
        
        const sessions = this.config.channels.map(channel => channel.run());
        
        return {
            ready: async () => {
                // wait for all channels to be ready
                await Promise.all(sessions.map(session => session.ready()));
            }
        };
    }
}
