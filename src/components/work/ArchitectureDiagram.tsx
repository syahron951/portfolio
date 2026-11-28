// Diagram arsitektur ERP-GO POS — SVG inline, warna dari token (ikut mode gelap).
// Sengaja tanpa nama klien, host, atau detail rahasia: hanya komponen & arah data.

const box = "fill-[var(--color-surface)] stroke-[var(--color-line)]";
const accentBox = "fill-[var(--color-tint)] stroke-[var(--color-accent-soft)]";
const label = "fill-[var(--color-text)] text-[15px] font-medium";
const sub = "fill-[var(--color-text-soft)] text-[12.5px]";

function Node({ x, y, w, h, title, note, accent }: { x: number; y: number; w: number; h: number; title: string; note: string; accent?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={16} className={accent ? accentBox : box} strokeWidth={1.5} />
      <text x={x + 18} y={y + 30} className={label}>
        {title}
      </text>
      <text x={x + 18} y={y + 52} className={sub}>
        {note}
      </text>
    </g>
  );
}

function Arrow({ d }: { d: string }) {
  return <path d={d} fill="none" className="stroke-[var(--color-accent)]" strokeWidth={1.5} markerEnd="url(#panah)" />;
}

export default function ArchitectureDiagram() {
  return (
    <figure className="overflow-x-auto rounded-[var(--radius-plate)] bg-surface p-4 shadow-mist sm:p-8">
      <svg
        viewBox="0 0 820 430"
        role="img"
        aria-labelledby="diagram-judul diagram-desk"
        className="min-w-[640px] font-sans"
      >
        <title id="diagram-judul">Arsitektur ERP-GO POS</title>
        <desc id="diagram-desk">
          Aplikasi kasir Flutter mengirim pesanan ke API Frappe. Di server, app keepup_modifier menghitung
          aturan modifier, app erpgo_pos menjadi lapisan POS, dan posa_fixup merapikan instalasi POS Awesome.
          Semuanya mencatat invoice dan stok ke ERPNext v15. Seluruh server berjalan di Docker.
        </desc>
        <defs>
          <marker id="panah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="fill-[var(--color-accent)]" />
          </marker>
        </defs>

        <Node x={20} y={40} w={200} h={72} title="Kasir Android" note="Flutter / Dart" accent />
        <Arrow d="M220 76 H300" />
        <text x={226} y={66} className={sub}>
          REST API
        </text>

        {/* Docker host */}
        <rect x={300} y={14} width={500} height={400} rx={22} fill="none" className="stroke-[var(--color-accent-soft)]" strokeDasharray="6 6" strokeWidth={1.5} />
        <text x={320} y={40} className={sub}>
          Docker (layered image frappe_docker)
        </text>

        <Node x={330} y={52} w={440} h={72} title="Frappe" note="API & app server" />
        <Arrow d="M450 124 V160" />
        <Arrow d="M650 124 V160" />

        <Node x={330} y={160} w={210} h={72} title="keepup_modifier" note="aturan modifier di backend" accent />
        <Node x={560} y={160} w={210} h={72} title="erpgo_pos" note="lapisan POS mandiri" accent />
        <Node x={560} y={252} w={210} h={60} title="POS Awesome" note="posa_fixup · idempoten" />
        <text x={500} y={286} className={sub} textAnchor="end">
          diff harness
        </text>
        <path d="M506 282 H556" fill="none" className="stroke-[var(--color-text-soft)]" strokeDasharray="4 4" strokeWidth={1.2} />

        <Arrow d="M435 232 V330" />
        <Arrow d="M665 312 V330" />
        <Node x={330} y={330} w={440} h={68} title="ERPNext v15" note="stok · akuntansi · invoice" />
      </svg>
      <figcaption className="mt-4 text-sm text-text-soft">
        Arsitektur disederhanakan. Inti ERPNext dan POS Awesome tidak diubah; logika baru hidup di app terpisah.
      </figcaption>
    </figure>
  );
}
