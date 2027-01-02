import { fmtNum } from '../lib/format.js'
import { isSideSet } from '../lib/workout-model.js'
import { setCells } from '../lib/set-rows.js'
import { t } from '../lib/i18n.js'

/**
 * Logged sets, one per line. rows: [{ set, name, marks }], `name` the set's number or "Warm-up",
 * `marks` its badges. Columns nobody logged anything in are left out.
 */
export default function SetTable({ id, rows, target, unit, speedUnit }) {
  const cells = rows.map(r => setCells(id, r.set, target, speedUnit))
  const weight = cells.some(c => c.weight != null), reps = cells.some(c => c.reps != null)
  // A per-side set carries each side's effort in its own label.
  const effort = rows.some(({ set: s }) => !isSideSet(s) && (s.rir != null || s.rpe != null))
  // A history can hold both scales; then each value says which it is.
  const rpe = rows.some(({ set: s }) => s.rpe != null && s.rir == null)
  const effortOf = s => (isSideSet(s) ? '' : s.rir != null ? (rpe ? t('RIR') + ' ' : '') + fmtNum(s.rir) : s.rpe != null ? t('RPE') + ' ' + fmtNum(s.rpe) : '–')
  const span = (weight ? 1 : 0) + (reps ? 1 : 0) || 1
  return <table className="settable">
    <thead><tr>
      <th scope="col">{t('Set')}</th>
      {weight && <th scope="col">{t('Weight')} ({unit})</th>}
      {reps && <th scope="col">{t('Reps')}</th>}
      {!weight && !reps && <th scope="col"><span className="vh">{t('Details')}</span></th>}
      {effort && <th scope="col">{rpe ? t('Effort') : t('Left in tank')}</th>}
      <th scope="col" className="m"><span className="vh">{t('Notes')}</span></th>
    </tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>
      <th scope="row">{r.name}</th>
      {cells[i].label != null ? <td colSpan={span}>{cells[i].label}</td> : <>
        {weight && <td>{cells[i].weight ?? '–'}</td>}
        {reps && <td>{cells[i].reps ?? '–'}</td>}
      </>}
      {effort && <td>{effortOf(r.set)}</td>}
      <td className="m">{r.marks}</td>
    </tr>)}</tbody>
  </table>
}
