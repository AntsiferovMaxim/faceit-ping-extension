import { createSignal, onCleanup, onMount, For } from 'solid-js';
import { getPingData, onPingDataChanged, type PingData } from '@/utils/storage';
import { FACEIT_REGIONS } from '@/utils/servers';
import { getPingQuality, type PingQuality } from '@/utils/ping';

const WIDE_THRESHOLD_PX = 150;

function latencyColor(q: PingQuality): string {
  if (q === 'good') return '#5cb85c';
  if (q === 'medium') return '#f0ad4e';
  if (q === 'bad') return '#e05252';
  return '#3a3a3a';
}

export default function PingWidget() {
  const [data, setData] = createSignal<PingData | null>(null);
  const [wide, setWide] = createSignal(false);
  let rootRef!: HTMLDivElement;

  onMount(async () => {
    setData(await getPingData());
    onCleanup(onPingDataChanged(setData));

    // ResizeObserver is more reliable than CSS container queries inside Shadow DOM,
    // since the shadow host element can get an unexpected computed inline-size.
    const ro = new ResizeObserver(([entry]) => {
      setWide(entry.contentRect.width >= WIDE_THRESHOLD_PX);
    });
    ro.observe(rootRef);
    onCleanup(() => ro.disconnect());
  });

  const latencyFor = (regionId: string) =>
    data()?.regions.find((r) => r.regionId === regionId)?.latency ?? null;

  return (
    <div ref={rootRef} class="fp-root" classList={{ 'fp-wide': wide() }}>
      <div class="fp-divider"/>

      <For each={FACEIT_REGIONS}>
        {(region) => {
          const latency = () => latencyFor(region.id);
          const quality = () => getPingQuality(latency());
          const color = () => latencyColor(quality());
          return (
            <div class="fp-row" title={`${region.label}: ${latency() ?? '—'} ms`}>
              <span class="fp-name">{region.label}</span>
              <span class="fp-flag">{region.flag}</span>
              <span class="fp-dot" style={{ background: color() }} />
              <span class="fp-ms" style={{ color: color() }}>
                {latency() !== null ? latency() : '—'}
              </span>
            </div>
          );
        }}
      </For>
    </div>
  );
}
