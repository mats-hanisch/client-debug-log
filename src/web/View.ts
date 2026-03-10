import { LogLevel, type LogEntry } from 'client-debug-log-shared';


import type { ViewData } from './ViewData';
import type { LogFilter } from './LogFilter';
import { LogFilterUtils } from './LogFilterUtils';


type LogFilterChangedCallback = (filter: LogFilter) => void;


export class View {
    // --- properties ---
    
    // DOM elements
    private readonly logContainer: HTMLElement;
    private readonly logFilters: HTMLElement;
    
    // event callbacks
    private logFilterChangedCallbacks: LogFilterChangedCallback[];
    
    // other members
    private scrollRatio: number;
    
    // --- constructor ---
    public constructor() {
        this.logContainer = document.getElementById('log-container') as HTMLElement;
        this.logFilters = document.getElementById('log-filters') as HTMLElement;
        this.logFilterChangedCallbacks = [];
        this.scrollRatio = 1; // Start at the bottom
        this.connectEvents();
    }
    
    // --- event binding methods ---
    
    public onLogFilterChanged(callback: LogFilterChangedCallback): void {
        this.logFilterChangedCallbacks.push(callback);
    }
    
    // --- gui manipulation methods ---
    
    public clearLogs(): void {
        // clear logs
        this.logContainer.innerHTML = '';
    }
    
    public appendLogEntry(entry: LogEntry): void {
        const nearBottom = this.logContainer.scrollHeight - this.logContainer.scrollTop - this.logContainer.clientHeight < 50;
        
        const entryDiv: HTMLDivElement = document.createElement("div");
        entryDiv.className = `log-entry ${entry.level}`;
        entryDiv.textContent = entry.msg;
        this.logContainer.appendChild(entryDiv);
        
        if (nearBottom) {
            this.logContainer.scrollTop = this.logContainer.scrollHeight;
        }
    }
    
    public refresh(viewData: ViewData): void {
        this.logContainer.innerHTML = '';
        
        for (const entry of viewData.logEntries) {
            this.appendLogEntry(entry);
        }
    }
    
    // --- private methods ---
    
    private connectEvents(): void {
        this.logContainer.addEventListener("scroll", () => {
            this.scrollRatio = this.logContainer.scrollTop / (this.logContainer.scrollHeight - this.logContainer.clientHeight);
        });
        
        // Adjust scroll on resize to maintain relative position
        window.addEventListener("resize", () => {
            const newScrollTop = this.scrollRatio * (this.logContainer.scrollHeight - this.logContainer.clientHeight);
            this.logContainer.scrollTop = newScrollTop;
        });
        
        this.logFilters.addEventListener("click", (event: PointerEvent) => {
            const button = (event.target as Element).closest("button");
            
            if (!button) {
                // click wasn't on a button
                return;
            }
            
            const level: string = button.dataset['level']!;
            
            const logFilter: LogFilter = {
                levels: level === 'all'
                    ? LogFilterUtils.getAllLogLevels()
                    : LogFilterUtils.getLogLevelsFromMinLevel(level as LogLevel)
            };
            
            this.logFilterChangedCallbacks.forEach(callback => callback(logFilter));
        });
    }
}
