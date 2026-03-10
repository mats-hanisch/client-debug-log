import type { LogEntry } from 'client-debug-log-shared';


import type { LoggingSession } from './LoggingSession';


export interface IChannel {
    refresh(): void;
    log(entry: LogEntry): void;
    run(): LoggingSession;
}
