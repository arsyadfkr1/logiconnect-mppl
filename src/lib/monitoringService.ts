export interface MonitoringEvent {
  id: string;
  source: 'runtime' | 'firestore' | 'storage';
  level: 'info' | 'warning' | 'error';
  message: string;
  meta?: Record<string, string | number | boolean>;
  timestamp: string;
}

export interface FirebaseUsageMetrics {
  firestoreOps: number;
  firestoreErrors: number;
  storageOps: number;
  storageErrors: number;
  lastErrorMessage?: string;
}

const MAX_EVENTS = 100;
const events: MonitoringEvent[] = [];
const usage: FirebaseUsageMetrics = {
  firestoreOps: 0,
  firestoreErrors: 0,
  storageOps: 0,
  storageErrors: 0,
};

function recordEvent(event: Omit<MonitoringEvent, 'id' | 'timestamp'>): MonitoringEvent {
  const entry: MonitoringEvent = {
    id: `mon-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ...event,
  };
  events.unshift(entry);
  if (events.length > MAX_EVENTS) events.pop();

  if (entry.level === 'error') {
    usage.lastErrorMessage = entry.message;
  }
  return entry;
}

export function trackFirestoreOp(ok: boolean, operation: string, target: string): void {
  usage.firestoreOps += 1;
  if (!ok) {
    usage.firestoreErrors += 1;
    recordEvent({
      source: 'firestore',
      level: 'error',
      message: `Firestore ${operation} gagal pada ${target}`,
      meta: { operation, target },
    });
  }
}

export function trackStorageOp(ok: boolean, operation: string, target: string): void {
  usage.storageOps += 1;
  if (!ok) {
    usage.storageErrors += 1;
    recordEvent({
      source: 'storage',
      level: 'error',
      message: `Storage ${operation} gagal pada ${target}`,
      meta: { operation, target },
    });
  }
}

export function captureRuntimeError(error: unknown, context = 'global'): void {
  const message = error instanceof Error ? error.message : String(error);
  recordEvent({
    source: 'runtime',
    level: 'error',
    message,
    meta: { context },
  });
  console.error(`[Monitoring:${context}]`, message);
}

export function getMonitoringSnapshot(): {
  usage: FirebaseUsageMetrics;
  recentEvents: MonitoringEvent[];
} {
  return {
    usage: { ...usage },
    recentEvents: [...events],
  };
}

export function initGlobalMonitoring(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('error', (e) => {
    captureRuntimeError(e.error || e.message, 'window.error');
  });
  window.addEventListener('unhandledrejection', (e) => {
    captureRuntimeError(e.reason, 'unhandledrejection');
  });
}
