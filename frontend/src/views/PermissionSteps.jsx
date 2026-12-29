// Phone app, after the first finished workout: the permission steps (lib/onboarding-perms.js decides which are due). One step per screen with a single Continue
// that always goes on to the OS dialog (App Review 5.1.1(iv): no way to skip the real ask from
// our own screen; "Don't allow" there is the user's no), and the app as soon as the list is through. A step with nothing to ask never renders, so a phone
// that already allowed everything goes straight on without a flash of this screen.
import { useEffect, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import { pendingSteps, markStepSeen } from '../lib/onboarding-perms.js'
import Icon from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'

// What each step says. Literal t() calls, so check-source-strings sees them; a new step adds its
// own entry here and its check/request in onboarding-perms.js.
const COPY = {
  notifications: () => ({
    icon: 'bell',
    title: t('Never miss the end of a rest'),
    lines: [t('Rest timer, right on the lock screen'), t('Training reminders, only if you switch them on')],
  }),
  appleHealth: () => ({
    icon: 'heart',
    title: t('Your workouts in Apple Health'),
    lines: [t('Workouts and weigh-ins saved to Apple Health'), t('Heart rate per set on your Apple Watch')],
    foot: t('You can change it anytime in Settings.'),
  }),
}

export default function PermissionSteps() {
  const done = useStore(s => s.finishPermSteps)
  const [steps, setSteps] = useState(null)
  const [i, setI] = useState(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => { pendingSteps().then(setSteps).catch(() => setSteps([])) }, [])
  const step = steps && steps[i]
  useEffect(() => { if (steps && !step) done() }, [steps, step])
  if (!step) return null

  const next = async () => {
    setBusy(true)
    markStepSeen(step.id)
    await Promise.resolve(step.request()).catch(() => false)
    setBusy(false)
    setI(i + 1)
  }
  const c = (COPY[step.id] || (() => ({ icon: 'info', title: step.id, lines: [] })))()
  return <div className="narrow" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '78vh', textAlign: 'center' }}>
    <div style={{ fontSize: 54, display: 'flex', justifyContent: 'center', color: 'var(--acc-ink)' }}><Icon name={c.icon} /></div>
    <h1 className="t-large" style={{ fontWeight: 700, margin: '12px 0 18px' }}>{c.title}</h1>
    <div style={{ display: 'grid', gap: 8, marginBottom: 28, textAlign: 'start' }}>
      {c.lines.map(l => <div key={l} className="row" style={{ gap: 10 }}><span style={{ color: 'var(--green-ink)' }}><Icon name="check" /></span><span className="small">{l}</span></div>)}
    </div>
    <Button variant="primary" disabled={busy} onClick={next}>{t('Continue')}</Button>
    <div className="dim small" style={{ marginTop: 18, lineHeight: 1.5 }}>{c.foot || t('You can change it anytime in your phone’s settings.')}</div>
  </div>
}
