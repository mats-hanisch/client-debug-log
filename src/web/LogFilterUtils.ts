import  { LogLevel, type LogEntry } from 'client-debug-log-shared';


import type { LogFilter } from './LogFilter';


export class LogFilterUtils {
    public static entryPassesFilter(entry: LogEntry, filter: LogFilter): boolean {
        // check if entry's level is in the filter
        return filter.levels.includes(entry.level);
    }
    
    public static getAllLogLevels(): LogLevel[] {
        return [LogLevel.Debug, LogLevel.Info, LogLevel.Warning, LogLevel.Error];
    }
    
    public static getLogLevelsFromMinLevel(minLevel: LogLevel): LogLevel[] {
        switch (minLevel) {
            case LogLevel.Debug:
                return [LogLevel.Debug, LogLevel.Info, LogLevel.Warning, LogLevel.Error];
            case LogLevel.Info:
                return [LogLevel.Info, LogLevel.Warning, LogLevel.Error];
            case LogLevel.Warning:
                return [LogLevel.Warning, LogLevel.Error];
            case LogLevel.Error:
                return [LogLevel.Error];
        }
    }
}
