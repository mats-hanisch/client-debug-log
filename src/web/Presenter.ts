import { type LogEntry } from 'client-debug-log-shared';


import type { SocketClient } from './SocketClient';
import type { DataStore } from './DataStore';
import type { View } from './View';
import type { LogFilter } from './LogFilter';
import { LogFilterUtils } from './LogFilterUtils';


export class Presenter {
    // --- properties ---
    private readonly socketClient: SocketClient;
    private readonly dataStore: DataStore;
    private readonly view: View;
    private readonly logFilter: LogFilter;
    
    // --- constructor ---
    public constructor(socketClient: SocketClient, dataStore: DataStore, view: View) {
        this.socketClient = socketClient;
        this.dataStore = dataStore;
        this.view = view;
        this.logFilter = {
            levels: LogFilterUtils.getAllLogLevels() // default to all levels
        };
    }
    
    // --- public methods ---
    
    public run(): void {
        // handle refresh of the client app
        this.socketClient.onRefresh(() => {
            this.dataStore.deleteLogEntries();
            this.view.clearLogs();
        });
        
        // handle logs
        this.dataStore.onLogAdded((entry: LogEntry) => {
            // only append log entry to view if it passes the current filter
            if (LogFilterUtils.entryPassesFilter(entry, this.logFilter)) {
                this.view.appendLogEntry(entry);
            }
        });
        
        // connect data store
        this.dataStore.connect();
        
        // handle log filter changes
        this.view.onLogFilterChanged((filter: LogFilter) => {
            this.logFilter.levels = [...filter.levels];
            const viewData = this.dataStore.getViewDataForLogFilter(this.logFilter);
            this.view.refresh(viewData);
        })
    }
}
