import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { pageHead } from "@/lib/neet/meta";

type Tab = "queue" | "cache" | "quorum";

function QueueSim() {
  const [arrival, setArrival] = useState(40);
  const [capacity, setCapacity] = useState(30);
  const [minutes, setMinutes] = useState(60);

  const result = useMemo(() => {
    const arrPerMin = arrival / 60;
    const capPerMin = capacity / 60;
    let queue = 0;
    let peak = 0;
    const series: number[] = [];
    for (let m = 1; m <= 120; m++) {
      const incoming = m <= minutes ? arrPerMin : 0;
      queue = Math.max(0, queue + incoming - capPerMin);
      peak = Math.max(peak, queue);
      if (m % 5 === 0) series.push(queue);
    }
    const peakWait = capPerMin > 0 ? peak / capPerMin : 0;
    return { peak, peakWait, endQueue: queue, series, unstable: arrival > capacity };
  }, [arrival, capacity, minutes]);

  const maxBar = Math.max(1, ...result.series);

  return (
    <div className="space-y-6">
      <p className="max-w-[43rem] text-muted">
        Simplified deterministic model: constant arrival rate for the burst window, then zero. Shows
        how quickly a queue builds when arrival exceeds capacity.
      </p>

      <div className="grid max-w-[43rem] gap-5 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="text-muted">Arrival rate (per hour): </span>
          <strong className="text-white">{arrival}</strong>
          <input
            type="range"
            min={10}
            max={100}
            value={arrival}
            onChange={(e) => setArrival(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Service capacity (per hour): </span>
          <strong className="text-white">{capacity}</strong>
          <input
            type="range"
            min={10}
            max={100}
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Burst length (min): </span>
          <strong className="text-white">{minutes}</strong>
          <input
            type="range"
            min={15}
            max={120}
            step={15}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
      </div>

      <div className="grid max-w-[43rem] gap-3 sm:grid-cols-3">
        <div className="border border-line bg-surface-1 p-4">
          <p className="text-xs text-muted">Peak queue</p>
          <p className="mt-1 font-mono text-2xl text-white">{result.peak.toFixed(1)}</p>
        </div>
        <div className="border border-line bg-surface-1 p-4">
          <p className="text-xs text-muted">Peak wait</p>
          <p className="mt-1 font-mono text-2xl text-white">{result.peakWait.toFixed(0)} min</p>
        </div>
        <div className="border border-line bg-surface-1 p-4">
          <p className="text-xs text-muted">Status during burst</p>
          <p
            className={`mt-1 font-mono text-lg font-bold ${result.unstable ? "text-warn" : "text-ok"}`}
          >
            {result.unstable ? "Growing" : "Stable"}
          </p>
        </div>
      </div>

      <div className="max-w-[56rem] border border-line bg-code p-5">
        <p className="mb-3 text-xs text-muted">Queue depth over 120 minutes (5-minute buckets)</p>
        <div className="flex h-36 items-end gap-1.5" role="img" aria-label="Queue depth chart">
          {result.series.map((v, i) => (
            <div
              key={i}
              title={`Minute ${(i + 1) * 5}: ${v.toFixed(1)} waiting`}
              className="flex-1 bg-accent/80"
              style={{ height: `${Math.max(2, (v / maxBar) * 100)}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CacheSim() {
  const [rps, setRps] = useState(1000);
  const [hitRate, setHitRate] = useState(85);
  const [cacheMs, setCacheMs] = useState(2);
  const [dbMs, setDbMs] = useState(30);

  const dbRps = Math.round(rps * (1 - hitRate / 100));
  const avgMs = (hitRate / 100) * cacheMs + (1 - hitRate / 100) * dbMs;

  return (
    <div className="space-y-6">
      <p className="max-w-[43rem] text-muted">
        Assumes a single cache layer in front of one database, ignoring stampedes and network
        jitter. Notice how small drops in hit rate multiply database load.
      </p>

      <div className="grid max-w-[43rem] gap-5 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-muted">Traffic (req/s): </span>
          <strong className="text-white">{rps}</strong>
          <input
            type="range"
            min={100}
            max={5000}
            step={100}
            value={rps}
            onChange={(e) => setRps(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Cache hit rate: </span>
          <strong className="text-white">{hitRate}%</strong>
          <input
            type="range"
            min={0}
            max={99}
            value={hitRate}
            onChange={(e) => setHitRate(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Cache latency (ms): </span>
          <strong className="text-white">{cacheMs} ms</strong>
          <input
            type="range"
            min={1}
            max={20}
            value={cacheMs}
            onChange={(e) => setCacheMs(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Database latency (ms): </span>
          <strong className="text-white">{dbMs} ms</strong>
          <input
            type="range"
            min={5}
            max={200}
            step={5}
            value={dbMs}
            onChange={(e) => setDbMs(Number(e.target.value))}
            className="mt-2 w-full accent-[var(--brand)]"
          />
        </label>
      </div>

      <div className="grid max-w-[43rem] gap-3 sm:grid-cols-3">
        <div className="border border-line bg-surface-1 p-4">
          <p className="text-xs text-muted">Average latency</p>
          <p className="mt-1 font-mono text-2xl text-white">{avgMs.toFixed(1)} ms</p>
        </div>
        <div className="border border-line bg-surface-1 p-4">
          <p className="text-xs text-muted">Database load</p>
          <p className={`mt-1 font-mono text-2xl ${dbRps > rps * 0.3 ? "text-warn" : "text-ok"}`}>
            {dbRps} req/s
          </p>
        </div>
        <div className="border border-line bg-surface-1 p-4">
          <p className="text-xs text-muted">Absorbed by cache</p>
          <p className="mt-1 font-mono text-2xl text-white">{rps - dbRps} req/s</p>
        </div>
      </div>
    </div>
  );
}

function QuorumSim() {
  const [split, setSplit] = useState(false);

  return (
    <div className="space-y-6">
      <p className="max-w-[43rem] text-muted">
        Five nodes require a majority (3 of 5) to elect a leader and accept writes. Cut the link
        between the two sides to see how quorum prevents split-brain.
      </p>

      <button
        type="button"
        onClick={() => setSplit((v) => !v)}
        className={split ? "btn-ink" : "btn-soft"}
      >
        {split ? "Heal network partition" : "Cut network (2 vs 3)"}
      </button>

      <div className="grid max-w-[56rem] gap-4 sm:grid-cols-2">
        <div
          className={`border p-5 ${split ? "border-warn bg-surface-1" : "border-ok bg-surface-1"}`}
        >
          <p className="text-sm font-bold text-white">Side A (2 nodes: N1, N2)</p>
          <p className="mt-2 font-mono text-sm text-muted">
            Nodes reachable: {split ? "2 / 5" : "5 / 5"}
          </p>
          <p className={`mt-3 font-bold ${split ? "text-warn" : "text-ok"}`}>
            {split ? "Writes blocked (no majority)" : "Writes accepted (majority)"}
          </p>
        </div>
        <div className="border border-ok bg-surface-1 p-5">
          <p className="text-sm font-bold text-white">Side B (3 nodes: N3, N4, N5)</p>
          <p className="mt-2 font-mono text-sm text-muted">
            Nodes reachable: {split ? "3 / 5" : "5 / 5"}
          </p>
          <p className="mt-3 font-bold text-ok">Writes accepted (majority)</p>
        </div>
      </div>
    </div>
  );
}

function SimulatorPage() {
  const [tab, setTab] = useState<Tab>("queue");
  const tabs: { id: Tab; label: string }[] = [
    { id: "queue", label: "Queue & load" },
    { id: "cache", label: "Cache & hit rate" },
    { id: "quorum", label: "Replication & partition" },
  ];

  return (
    <div className="page">
      <p className="text-muted">Interactive</p>
      <h1 className="ruled mt-1 max-w-[56rem] text-4xl">System simulator</h1>
      <p className="mt-5 max-w-[43rem]">
        Change the numbers and watch how the system reacts. Each model states its simplifying
        assumptions — use it to build intuition, not as a production forecast.
      </p>

      <div role="tablist" aria-label="Simulators" className="mt-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`border px-4 py-2 text-sm font-bold ${
              tab === t.id
                ? "border-accent bg-accent text-side"
                : "border-line text-text hover:border-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <section className="mt-8">
        {tab === "queue" && <QueueSim />}
        {tab === "cache" && <CacheSim />}
        {tab === "quorum" && <QuorumSim />}
      </section>
    </div>
  );
}

export const Route = createFileRoute("/simulator")({
  head: () =>
    pageHead(
      "System simulator",
      "Interactive queue, cache hit rate, and majority quorum simulations.",
    ),
  component: SimulatorPage,
});
