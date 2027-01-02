import { useMemo, useState } from 'react'
import { fmtDateRange, fmtVol } from '../lib/format.js'
import { volumeCompare } from '../lib/volume-compare.js'
import { t } from '../lib/i18n.js'
import { Segmented } from './ui.jsx'
import LineChart from './LineChart.jsx'

/** Stats: what was lifted in a period, beside the same stretch before it. */
export default function VolumeCard({ S }) {
  const [days, setDays] = useState(30)
  const { cur, prev, pct } = useMemo(() => volumeCompare(S, days), [S, days])
  const vol = v => fmtVol(Math.round(v), S.unit)
  // The hover says both running totals, so the lines need no reading off the axis.
  const anchors = useMemo(() => cur.points.map((p, i) => ({ ...p, note: vol(p.y) + (prev.volume > 0 ? ' / ' + vol(prev.points[i].y) : '') })), [cur, prev, S.unit])   // eslint-disable-line react-hooks/exhaustive-deps
  const series = [{ points: cur.points, color: 'var(--acc)' }, ...(prev.volume > 0 ? [{ points: prev.points, color: 'var(--teal)' }] : [])]
  const side = (p, color, change) => <div className="volcmp-s">
    <div className="volcmp-v">{vol(p.volume)}{change}</div>
    <div className="small dim"><i style={{ background: color }} aria-hidden="true" />{fmtDateRange(p.from, p.to)}</div>
  </div>
  return <div className="card" data-volume-card>
    <h2>{t('Volume')}</h2>
    <Segmented className="seg-range" of={t('Volume')} value={days} onChange={setDays}
      options={[{ value: 30, label: '1M' }, { value: 90, label: '3M' }, { value: 365, label: '1Y' }]} />
    <div className="volcmp">
      {side(cur, 'var(--acc)', pct != null && <span className={'volcmp-p' + (pct > 0 ? ' up' : '')}>{pct > 0 ? '▲' : pct < 0 ? '▼' : '='} {Math.abs(pct)}%</span>)}
      {side(prev, 'var(--teal)')}
    </div>
    {cur.volume + prev.volume > 0
      ? <div className="chart"><LineChart points={anchors} series={series} h={130} unit={S.unit} /></div>
      : <div className="empty small">{t('No workouts in this period.')}</div>}
  </div>
}
