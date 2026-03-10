
export class ClientDebugLogError extends Error {
    // --- constructor ---
    public constructor(msg: string, cause?: unknown) {
        // assemble error string repr
        let causeStrRepr: string;
        
        try {
            causeStrRepr = JSON.stringify(cause, null, 2);
        } catch {
            try {
                causeStrRepr = String(cause);
            }
            catch {
                causeStrRepr = '<unrepresentable>';
            }
        }
        
        // instantiate Error
        super(`client-debug-log: ${msg}\n\nError caused by: ${causeStrRepr}`);
        
        // set name and cause
        this.name = 'ClientDebugLogError';
        this.cause = cause;
    }
}
