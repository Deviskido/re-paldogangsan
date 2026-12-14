export function safeExternalUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return;
  try {
    const url = new URL(value);
    if (url.username || url.password) return;
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
  } catch {
    return;
  }
}
