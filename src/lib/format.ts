export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "--";
  if (ms < 1) return "<1 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function formatTimestamp(ms: number): string {
  if (!ms || !Number.isFinite(ms)) return "--";
  return new Date(ms).toLocaleTimeString("zh-CN", { hour12: false });
}
