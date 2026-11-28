// Diagram arsitektur sistem kasir — generik: tanpa nama aplikasi internal, klien, host, atau kode.

const box = "fill-paper stroke-line";
const label = "fill-ink text-[15px] font-medium";
const sub = "fill-ink-soft text-[12.5px]";

function Node({ x, y, w, title, note }: { x: number; y: number; w: number; title: string; note: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={70} rx={14} className={box} strokeWidth={1.5} />
      <text x={x + 18} y={y + 30} className={label}>{title}</text>
      <text x={x + 18} y={y + 52} className={sub}>{note}</text>
    </g>
  );
}

const arrow = (d: string) => <path d={d} fill="none" className="stroke-moss" strokeWidth={1.5} markerEnd="url(#panah)" />;

export default function ArchitectureDiagram() {
  return (
    <figure className="overflow-x-auto">
      <svg viewBox="0 0 860 260" role="img" aria-labelledby="dg-t dg-d" className="min-w-[640px] font-sans">
        <title id="dg-t">Arsitektur sistem kasir</title>
        <desc id="dg-d">Aplikasi kasir di tablet mengirim pesanan ke API. Server menghitung aturan menu, lalu ERP mencatat transaksi, stok, dan pembukuan.</desc>
        <defs>
          <marker id="panah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-moss" />
          </marker>
        </defs>
        <Node x={10} y={95} w={180} title="Aplikasi kasir" note="tablet Android" />
        {arrow("M190 130 H250")}
        <Node x={250} y={95} w={170} title="API" note="pesanan & pembayaran" />
        {arrow("M420 130 H480")}
        <Node x={480} y={30} w={170} title="Aturan menu" note="dihitung di server" />
        <Node x={480} y={160} w={170} title="ERP" note="transaksi terpusat" />
        {arrow("M565 100 V160")}
        {arrow("M650 195 H700")}
        <Node x={700} y={160} w={150} title="Stok & buku" note="otomatis" />
      </svg>
    </figure>
  );
}
