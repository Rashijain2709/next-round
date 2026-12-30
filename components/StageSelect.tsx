import { STAGE_NAMES, STAGES, type Stage } from '@/lib/jobs'

type Props = { stage: Stage; label: string; onChange: (stage: Stage) => void; className?: string }

export default function StageSelect({ stage, label, onChange, className = '' }: Props) {
  return (
    <select aria-label={label} value={stage} onChange={(event) => onChange(event.target.value as Stage)} className={`field ${className}`}>
      {STAGES.map((name) => <option key={name} value={name}>{STAGE_NAMES[name]}</option>)}
    </select>
  )
}
