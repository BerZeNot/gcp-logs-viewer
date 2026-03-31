export function formatTimestamp(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${dd}-${mm}-${yyyy} ${hh}:${min}:${ss}:${ms}`;
}

export function getContainerName(resource: { labels: Record<string, string> }): string {
  return resource.labels.container_name || resource.labels.pod_name || 'unknown';
}

export function getSummaryText(textPayload?: string): string {
  if (!textPayload) return '';
  return textPayload;
}

export function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isArray(value: unknown): value is unknown[] {
  return Array.isArray(value);
}
