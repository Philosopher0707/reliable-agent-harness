import fs from 'node:fs';
import path from 'node:path';

const SECRET_PATTERNS: RegExp[] = [
  /sk-[A-Za-z0-9_-]{12,}/g,
  /Bearer\s+[A-Za-z0-9._-]+/gi,
  /(api[_-]?key|secret|token|password)\s*[:=]\s*["']?([^\s"']+)["']?/gi,
];

/**
 * Redacts common secret patterns from untrusted text before logging.
 */
export function redactSecrets(input: string): string {
  let out = input;
  for (const pattern of SECRET_PATTERNS) {
    out = out.replace(pattern, '[REDACTED]');
  }
  return out;
}

/**
 * Writes a file atomically via a temporary sibling file and rename.
 */
export function writeFileAtomic(filePath: string, content: string): void {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const tmpPath = path.join(dir, `.${path.basename(filePath)}.${process.pid}.tmp`);
  fs.writeFileSync(tmpPath, content, { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
}

/**
 * Appends a redacted JSONL audit entry to `logPath`.
 */
export function appendAuditEvent(
  logPath: string,
  event: { action: string; status: 'ok' | 'blocked' | 'error'; detail: string },
): void {
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const record = {
    ts: new Date().toISOString(),
    action: event.action,
    status: event.status,
    detail: redactSecrets(event.detail),
  };
  fs.appendFileSync(logPath, JSON.stringify(record) + '\n', {
    encoding: 'utf8',
    mode: 0o600,
  });
}
