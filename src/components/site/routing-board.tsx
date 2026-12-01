import { EyeOff, LockKeyhole } from "lucide-react";

/**
 * The hero "routing board": senders deposit into the shielded pool (public),
 * pay privately inside it, recipients withdraw (public). Illustration only;
 * it shows how the product works, never live data.
 */
const LEFT = [96, 196, 296];
const RIGHT = [96, 196, 296];
const routes = LEFT.map((y, i) => `M70 ${y}C170 ${y} 170 196 290 196S410 ${RIGHT[i]} 510 ${RIGHT[i]}`);

export function RoutingBoard() {
  return (
    <figure className="relative m-0 w-full" aria-label="Illustration: money enters a shielded pool publicly, moves privately inside it, and leaves publicly">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[84%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[22px]"
        style={{ background: "radial-gradient(circle, #18565a77 0%, #17686e25 40%, transparent 70%)" }}
        data-glow
      />
      <div className="relative z-10 lg:[transform:perspective(1100px)_rotateY(-5deg)_rotateX(2deg)]">
      <div data-board className="sb-glass overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-5 md:px-7">
          <div className="grid gap-1">
            <span className="text-[12px] font-medium text-ink-3">How a private payment moves</span>
            <strong className="font-display text-lg font-semibold tracking-[-0.02em]">Through the shielded pool</strong>
          </div>
          <span className="sb-badge" data-tone="private">
            <span className="sb-dot" aria-hidden /> Testnet
          </span>
        </div>
        <div className="relative px-4 pb-4 pt-5 md:px-6">
          <div className="grid grid-cols-3 gap-2 px-1 text-[12px]">
            <span className="grid gap-1"><b className="font-semibold uppercase tracking-[0.12em] text-public">Deposit</b><span className="text-ink-2">Public</span></span>
            <span className="grid justify-items-center gap-1 text-center"><b className="font-semibold uppercase tracking-[0.12em] text-mint">Inside the pool</b><span className="text-ink">Who and how much: hidden</span></span>
            <span className="grid justify-items-end gap-1 text-right"><b className="font-semibold uppercase tracking-[0.12em] text-public">Withdraw</b><span className="text-ink-2">Public</span></span>
          </div>
          <svg viewBox="0 0 580 392" className="mt-1 h-auto w-full overflow-visible" aria-hidden>
            <defs>
              <linearGradient id="sb-route" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#f5cf86" stopOpacity=".55" />
                <stop offset=".38" stopColor="#5df1d9" />
                <stop offset=".62" stopColor="#5df1d9" />
                <stop offset="1" stopColor="#f5cf86" stopOpacity=".55" />
              </linearGradient>
            </defs>
            <path d="M0 196H580M0 96H580M0 296H580" stroke="#fff" strokeOpacity=".04" />
            <ellipse cx="290" cy="196" rx="112" ry="150" fill="#2ae9c1" fillOpacity=".03" stroke="#69e5d2" strokeOpacity=".28" strokeDasharray="4 7" />
            {routes.map((d, i) => (
              <path key={i} data-route d={d} stroke="url(#sb-route)" strokeWidth="2" fill="none" />
            ))}
            {LEFT.map((y) => (
              <g key={`l${y}`}>
                <circle cx="70" cy={y} r="6" fill="#f5cf86" />
                <circle cx="70" cy={y} r="13" stroke="#f5cf86" strokeOpacity=".25" fill="none" />
              </g>
            ))}
            {RIGHT.map((y) => (
              <g key={`r${y}`}>
                <circle cx="510" cy={y} r="6" fill="#f5cf86" />
                <circle cx="510" cy={y} r="13" stroke="#f5cf86" strokeOpacity=".25" fill="none" />
              </g>
            ))}
            {routes.map((_, i) => (
              <circle key={i} data-packet r="4.5" cx="70" cy={LEFT[i]} fill="#a4fdf4" style={{ filter: "drop-shadow(0 0 8px #7ffff0)", opacity: 0 }} />
            ))}
            <circle cx="290" cy="196" r="40" fill="#062a31" stroke="#58edcf" strokeOpacity=".65" />
          </svg>
          <div className="pointer-events-none absolute left-1/2 top-[calc(50%+6px)] grid -translate-x-1/2 -translate-y-1/2 place-items-center text-mint">
            <LockKeyhole size={26} aria-hidden />
          </div>

        </div>
      </div>
      </div>
      <div data-receipt className="sb-glass absolute -bottom-6 left-2 z-20 hidden items-center gap-3 rounded-[14px] px-4 py-3 shadow-[var(--shadow-float)] sm:flex lg:-left-8">
        <span className="grid size-10 place-items-center rounded-[10px] bg-mint/12 text-mint">
          <EyeOff size={18} aria-hidden />
        </span>
        <span className="grid gap-0.5">
          <span className="text-[12px] text-ink-2">Recipient and amount</span>
          <strong className="text-[15px] font-semibold">Only you and them</strong>
        </span>
      </div>
    </figure>
  );
}
