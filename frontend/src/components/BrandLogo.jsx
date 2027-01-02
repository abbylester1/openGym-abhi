// The GymOS logo, "Rising Plates": three bars climbing, the tallest in coral, on a cobalt tile,
// then "Gym" plus "OS" in cobalt. Brand colours, not the accent. Never mirrored in RTL.

// [x, y, width, height, fill] on a 96x96 grid
const BARS = [[22, 52, 14, 24, '#fff'], [41, 38, 14, 38, '#fff'], [60, 20, 14, 56, '#ff5e3a']]

const bars = color => BARS.map(([x, y, w, h, fill]) => <rect key={x} x={x} y={y} width={w} height={h} rx="4" fill={color || fill} />)

/** The mark alone, `height` px square. `color` draws just the bars in that one colour. */
export function BrandMark({ height = 24, color, className, style }) {
  return (
    <svg className={className} viewBox={color ? '20 18 56 60' : '0 0 96 96'} width={color ? height * 56 / 60 : height} height={height}
      aria-hidden="true" focusable="false" style={{ flex: 'none', ...style }}>
      {!color && <rect width="96" height="96" rx="22" fill="#1d63ed" />}
      {bars(color)}
    </svg>
  )
}

/** The lockup at `size` px type. "Gym" follows the theme (index.css .brand-lockup). */
export default function BrandLogo({ size = 34, as: Tag = 'span', className = '', style }) {
  return (
    <Tag className={('brand-lockup ' + className).trim()} dir="ltr" style={{ fontSize: size, ...style }}>
      <svg className="brand-lockup-mark" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
        <rect width="96" height="96" rx="22" fill="#1d63ed" />
        {bars()}
      </svg>
      <span className="brand-lockup-open">Gym</span><span className="brand-lockup-gym">OS</span>
    </Tag>
  )
}
