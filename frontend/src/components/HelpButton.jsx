import { useUI } from '../store/useUI.js'
import { nameIn } from '../lib/a11y-name.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

/** An (i) that opens the longer explanation, so the card itself stays short. */
export default function HelpButton({ title, lines }) {
  return <button type="button" className="helpbtn" aria-label={nameIn(title, t('Details'))} aria-haspopup="dialog"
    onClick={() => useUI.getState().openSheet(() => <>
      <h3>{title}</h3>
      {lines.map(l => <p key={l} className="muted small" style={{ lineHeight: 1.5, marginBottom: 12 }}>{l}</p>)}
    </>)}><Icon name="info" /></button>
}
