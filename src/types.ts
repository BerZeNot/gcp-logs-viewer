export interface GCPLogEntry {
  textPayload?: string;
  jsonPayload?: Record<string, unknown>;
  insertId: string;
  resource: {
    type: string;
    labels: Record<string, string>;
  };
  timestamp: string;
  severity: string;
  labels?: Record<string, string>;
  logName: string;
  receiveTimestamp: string;
  [key: string]: unknown;
}

export type SeverityLevel = 'DEFAULT' | 'DEBUG' | 'INFO' | 'NOTICE' | 'WARNING' | 'ERROR' | 'CRITICAL' | 'ALERT' | 'EMERGENCY';
