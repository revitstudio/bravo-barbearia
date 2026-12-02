import type { Product } from './config'

const INK = '#141210'
const CREAM = '#efe6d6'

function Label({ x, y, w, color = CREAM, ink = INK, small = '' }: { x: number; y: number; w: number; color?: string; ink?: string; small?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={34} rx={3} fill={color} />
      <text x={x + w / 2} y={y + 19} textAnchor="middle" fontFamily="'Big Shoulders Display',sans-serif" fontWeight={800} fontSize={17} letterSpacing={3} fill={ink}>BRAVO</text>
      {small && <text x={x + w / 2} y={y + 29} textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={6.5} letterSpacing={1.4} fill={ink}>{small}</text>}
    </g>
  )
}

/** Ilustrações das embalagens, desenhadas em SVG (sem depender de fotos). */
export default function ProductArt({ product }: { product: Product }) {
  const t = product.tint
  const light = t === CREAM
  const ink = light ? INK : CREAM
  switch (product.art) {
    case 'tin':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="168" rx="70" ry="10" fill="rgba(0,0,0,.18)" />
          <rect x="38" y="96" width="124" height="66" rx="10" fill={t} />
          <rect x="38" y="96" width="124" height="66" rx="10" fill="url(#shade)" />
          <ellipse cx="100" cy="96" rx="62" ry="16" fill={t} />
          <rect x="34" y="70" width="132" height="30" rx="8" fill={INK} />
          <ellipse cx="100" cy="70" rx="66" ry="17" fill="#2a2622" />
          <ellipse cx="100" cy="68" rx="48" ry="11" fill="none" stroke={CREAM} strokeOpacity=".35" />
          <text x="100" y="73" textAnchor="middle" fontFamily="'Big Shoulders Display',sans-serif" fontWeight={800} fontSize={15} letterSpacing={4} fill={CREAM}>BRAVO</text>
          <text x="100" y="136" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={9} letterSpacing={2} fill={ink}>{product.name.toUpperCase()}</text>
          <text x="100" y="150" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={7.5} letterSpacing={1.5} fill={ink} opacity=".7">{product.size}</text>
          <Defs />
        </svg>
      )
    case 'dropper':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="182" rx="40" ry="7" fill="rgba(0,0,0,.18)" />
          <rect x="88" y="14" width="24" height="30" rx="11" fill={INK} />
          <rect x="82" y="40" width="36" height="22" rx="3" fill="#2a2622" />
          <path d="M72 66h56c6 0 10 4 10 10v96c0 6-4 10-10 10H72c-6 0-10-4-10-10V76c0-6 4-10 10-10Z" fill="#5a3412" />
          <path d="M72 66h56c6 0 10 4 10 10v96c0 6-4 10-10 10H72c-6 0-10-4-10-10V76c0-6 4-10 10-10Z" fill="url(#shade)" />
          <rect x="70" y="74" width="8" height="100" rx="4" fill="#fff" opacity=".12" />
          <rect x="62" y="98" width="76" height="62" fill={t} />
          <text x="100" y="122" textAnchor="middle" fontFamily="'Big Shoulders Display',sans-serif" fontWeight={800} fontSize={16} letterSpacing={3} fill={INK}>BRAVO</text>
          <text x="100" y="138" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={7} letterSpacing={1.4} fill={INK}>BEARD OIL</text>
          <text x="100" y="151" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={7} letterSpacing={1.4} fill={INK} opacity=".7">{product.size}</text>
          <Defs />
        </svg>
      )
    case 'bottle':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="184" rx="46" ry="7" fill="rgba(0,0,0,.18)" />
          <rect x="84" y="12" width="32" height="14" rx="3" fill={INK} />
          <rect x="90" y="24" width="20" height="16" fill="#2a2622" />
          <path d="M66 52c0-8 10-14 34-14s34 6 34 14v122c0 6-4 10-10 10H76c-6 0-10-4-10-10V52Z" fill={t} />
          <path d="M66 52c0-8 10-14 34-14s34 6 34 14v122c0 6-4 10-10 10H76c-6 0-10-4-10-10V52Z" fill="url(#shade)" />
          <rect x="72" y="58" width="7" height="116" rx="3.5" fill="#fff" opacity=".1" />
          <Label x={68} y={92} w={64} small="2 EM 1" />
          <text x="100" y="150" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={6.5} letterSpacing={1} fill={ink} opacity=".8">SHAMPOO · {product.size}</text>
          <Defs />
        </svg>
      )
    case 'tube':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="180" rx="66" ry="8" fill="rgba(0,0,0,.18)" />
          <g transform="rotate(-14 100 110)">
            <path d="M40 92h106l12 8v24l-12 8H40c-4 0-6-2-6-6V98c0-4 2-6 6-6Z" fill={t} stroke="#d8ccb6" />
            <path d="M40 92h106l12 8v24l-12 8H40c-4 0-6-2-6-6V98c0-4 2-6 6-6Z" fill="url(#shade)" />
            <rect x="158" y="102" width="22" height="20" rx="3" fill={INK} />
            <rect x="26" y="90" width="10" height="44" rx="2" fill="#d8ccb6" />
            <text x="88" y="114" textAnchor="middle" fontFamily="'Big Shoulders Display',sans-serif" fontWeight={800} fontSize={18} letterSpacing={4} fill={INK}>BRAVO</text>
            <text x="88" y="125" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={6.5} letterSpacing={1.4} fill="#c8321e">SHAVE GEL · {product.size}</text>
          </g>
          <Defs />
        </svg>
      )
    case 'comb':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="164" rx="76" ry="7" fill="rgba(0,0,0,.18)" />
          <g transform="rotate(-8 100 100)">
            <rect x="24" y="64" width="152" height="30" rx="6" fill={t} />
            {Array.from({ length: 26 }, (_, i) => (
              <rect key={i} x={28 + i * 5.6} y={90} width={3} height={i < 9 ? 44 : 34} rx={1.5} fill={t} />
            ))}
            <rect x="24" y="64" width="152" height="30" rx="6" fill="url(#wood)" />
            <text x="100" y="84" textAnchor="middle" fontFamily="'Big Shoulders Display',sans-serif" fontWeight={800} fontSize={15} letterSpacing={6} fill={INK} opacity=".55">BRAVO</text>
          </g>
          <Defs />
        </svg>
      )
    case 'box':
      return (
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <ellipse cx="100" cy="176" rx="78" ry="8" fill="rgba(0,0,0,.2)" />
          <path d="M28 70 100 46l72 24v86l-72 22-72-22V70Z" fill={INK} />
          <path d="M100 94v84l72-22V70l-72 24Z" fill="#1f1b18" />
          <path d="M28 70l72 24 72-24-72-24-72 24Z" fill={t} />
          <path d="M64 58l72 24M136 58 64 82" stroke={CREAM} strokeWidth="5" opacity=".9" />
          <g transform="translate(64 124) skewY(18.4)">
            <text x="0" y="0" textAnchor="middle" fontFamily="'Big Shoulders Display',sans-serif" fontWeight={800} fontSize={16} letterSpacing={2.5} fill={CREAM}>BRAVO</text>
            <text x="0" y="13" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={6.5} letterSpacing={1.2} fill="#d9a441">RITUAL KIT</text>
          </g>
          <circle cx="146" cy="122" r="15" fill="none" stroke="#d9a441" strokeWidth="1.5" />
          <text x="146" y="126" textAnchor="middle" fontFamily="'DM Mono',monospace" fontSize={9} fill="#d9a441">4×</text>
          <Defs />
        </svg>
      )
    default:
      return null
  }
}

function Defs() {
  return (
    <defs>
      <linearGradient id="shade" x1="0" x2="1">
        <stop offset="0" stopColor="#000" stopOpacity=".28" />
        <stop offset=".35" stopColor="#fff" stopOpacity=".1" />
        <stop offset=".6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity=".32" />
      </linearGradient>
      <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity=".18" />
        <stop offset="1" stopColor="#000" stopOpacity=".2" />
      </linearGradient>
    </defs>
  )
}
