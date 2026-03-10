import type { LogEntry } from 'client-debug-log-shared';


import type { IChannel } from '../common/IChannel.js';
import type { LoggingSession } from '../common/LoggingSession.js';


export class ConsoleChannel implements IChannel {
    // --- constructor ---
    public constructor() {
        // nothing to initialize for ConsoleChannel
    }
    
    // --- IChannel implementation ---
    
    public refresh(): void {
        console.clear();
    }
    
    public log(entry: LogEntry): void {
        console.log(`[${entry.timestamp}] [${entry.level.toLowerCase()}] ${entry.msg}`);
    }
    
    public run(): LoggingSession {
        // nothing to do for ConsoleChannel
        return {
            // resolve immediately
            ready: async () => Promise.resolve()
        };
    }
}
