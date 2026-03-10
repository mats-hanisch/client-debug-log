import type { LogEntry } from 'client-debug-log-shared';


import type { SocketClient } from './SocketClient';
import type { LogFilter } from './LogFilter';
import type { ViewData } from './ViewData';
import { LogFilterUtils } from './LogFilterUtils';


type LogAddedCallback = (entry: LogEntry) => void;


export class DataStore {
    // --- properties ---
    private readonly socketClient: SocketClient;
    private logAddedCallbacks: LogAddedCallback[];
    private logEntries: LogEntry[];
    
    // --- constructor ---
    public constructor(socketClient: SocketClient) {
        this.socketClient = socketClient;
        this.logAddedCallbacks = [];
        this.logEntries = [];
    }
    
    // --- public methods ---
    
    public deleteLogEntries(): void {
        this.logEntries = [];
    }
    
    public onLogAdded(callback: LogAddedCallback): void {
        this.logAddedCallbacks.push(callback);
    }
    
    public connect(): void {
        this.connectSocket();
    }
    
    public getViewDataForLogFilter(filter: LogFilter): ViewData {
        return {
            logEntries: this.logEntries.filter((entry: LogEntry) => {
                return LogFilterUtils.entryPassesFilter(entry, filter);
            })
        }
    }
    
    // --- private methods ---
    
    private connectSocket(): void {
        this.socketClient.onLog((entry: LogEntry) => {
            this.logEntries.push(entry);
            this.logAddedCallbacks.forEach(callback => callback(entry));
        })
    }
}
