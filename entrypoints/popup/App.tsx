import { createSignal, onCleanup, onMount, For, Show } from 'solid-js';
import { getPingData, onPingDataChanged, type PingData } from '@/utils/storage';
import { FACEIT_REGIONS } from '@/utils/servers';
import { getPingQuality, type PingQuality } from '@/utils/ping';
import './App.css';

function qualityColor(q: PingQuality): string {
  if (q === 'good') return '#5cb85c';
  if (q === 'medium') return '#f0ad4e';
  if (q === 'bad') return '#d9534f';
  return '#555';
}

function qualityLabel(q: PingQuality): string {
  if (q === 'good') return 'Good';
  if (q === 'medium') return 'OK';
  if (q === 'bad') return 'High';
  return '—';
}

function timeAgo(ts: number): string {
  const seconds = Math.round((Date.now() - ts) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.round(seconds / 60)}m ago`;
}

export default function App() {
  const [data, setData] = createSignal<PingData | null>(null);
  const [tick, setTick] = createSignal(0);

  onMount(async () => {
    const initial = await getPingData();
    setData(initial);

    const unsubscribe = onPingDataChanged(setData);
    onCleanup(unsubscribe);

    // Refresh "X ago" label every 5s
    const interval = setInterval(() => setTick((t) => t + 1), 5_000);
    onCleanup(() => clearInterval(interval));
  });

  const lastUpdated = () => {
    void tick(); // reactive dependency
    const ts = data()?.lastMeasuredAt;
    return ts ? timeAgo(ts) : null;
  };

  return (
    <div class="popup">
      <header class="popup-header">
        <span class="popup-title">FACEIT Ping</span>
        <Show when={lastUpdated()}>
          <span class="popup-updated">Updated {lastUpdated()}</span>
        </Show>
      </header>

      <Show
        when={data() !== null}
        fallback={<div class="popup-empty">Measuring ping…</div>}
      >
        <div class="popup-list">
          <For each={FACEIT_REGIONS}>
            {(region) => {
              const entry = () =>
                data()?.regions.find((r) => r.regionId === region.id);
              const latency = () => entry()?.latency ?? null;
              const quality = () => getPingQuality(latency());

              return (
                <div class="popup-row">
                  <span class="popup-flag">{region.flag}</span>
                  <span class="popup-region">{region.label}</span>
                  <div class="popup-ping">
                    <span
                      class="popup-dot"
                      style={{ background: qualityColor(quality()) }}
                    />
                    <span
                      class="popup-ms"
                      style={{ color: qualityColor(quality()) }}
                    >
                      {latency() !== null ? `${latency()} ms` : '—'}
                    </span>
                    <span class="popup-quality">{qualityLabel(quality())}</span>
                  </div>
                </div>
              );
            }}
          </For>
        </div>
      </Show>

      <footer class="popup-footer">
        <span class="popup-legend">
          <span style={{ color: '#5cb85c' }}>●</span> &lt;50ms
          &nbsp;
          <span style={{ color: '#f0ad4e' }}>●</span> 50–100ms
          &nbsp;
          <span style={{ color: '#d9534f' }}>●</span> &gt;100ms
        </span>
        <div class="popup-author">
          <span>Antsyfierov Maksym</span>
          <a
            class="popup-github"
            href="https://github.com/AntsiferovMaxim/faceit-ping-extension"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </footer>
    </div>
  );
}
