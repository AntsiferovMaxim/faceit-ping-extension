const PING_TIMEOUT_MS = 3_000;
const PING_SAMPLES = 3;

/**
 * Measure a single HTTPS round-trip to a URL.
 * The server may return any HTTP response — we only care about timing.
 * Timeout → returns null.
 */
async function singlePing(url: string): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PING_TIMEOUT_MS);

  try {
    const start = performance.now();
    await fetch(url, {
      method: 'HEAD',
      cache: 'no-store',
      mode: 'no-cors',
      signal: controller.signal,
    });
    return Math.round(performance.now() - start);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') return null;
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Ping a URL: warmup + N samples → median.
 */
export async function measurePing(url: string): Promise<number | null> {
  await singlePing(url); // warmup: establishes TCP/TLS

  const samples: number[] = [];
  for (let i = 0; i < PING_SAMPLES; i++) {
    const t = await singlePing(url);
    if (t !== null) samples.push(t);
  }

  if (samples.length === 0) return null;
  samples.sort((a, b) => a - b);
  return samples[Math.floor(samples.length / 2)];
}

/** Map a latency value to a quality tier for colour coding. */
export type PingQuality = 'good' | 'medium' | 'bad' | 'unknown';

export function getPingQuality(latency: number | null): PingQuality {
  if (latency === null) return 'unknown';
  if (latency < 50) return 'good';
  if (latency < 100) return 'medium';
  return 'bad';
}
