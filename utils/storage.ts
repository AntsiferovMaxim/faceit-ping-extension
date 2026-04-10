export interface RegionPing {
  regionId: string;
  latency: number | null;
  measuredAt: number; // Unix timestamp ms
}

export interface PingData {
  regions: RegionPing[];
  lastMeasuredAt: number;
}

const KEY = 'pingData';

export async function getPingData(): Promise<PingData | null> {
  const result = await browser.storage.local.get(KEY);
  return (result[KEY] as PingData) ?? null;
}

export async function setPingData(data: PingData): Promise<void> {
  await browser.storage.local.set({ [KEY]: data });
}

/** Subscribe to ping data changes. Returns an unsubscribe function. */
export function onPingDataChanged(cb: (data: PingData) => void): () => void {
  const listener = (changes: Record<string, Browser.storage.StorageChange>) => {
    if (changes[KEY]?.newValue) {
      cb(changes[KEY].newValue as PingData);
    }
  };
  browser.storage.local.onChanged.addListener(listener);
  return () => browser.storage.local.onChanged.removeListener(listener);
}
