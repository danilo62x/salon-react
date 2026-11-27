import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

interface Props {
  steps: string[]
  current: number
  /** allow jumping back to a completed step */
  onStep?: (idx: number) => void
}

export default function StepIndicator({ steps, current, onStep }: Props) {
  const { t } = useTranslation()
  return (
    <ol className="flex w-full items-center">
      {steps.map((labelKey, i) => {
        const done = i < current
        const active = i === current
        const clickable = onStep && i < current
        return (
          <li key={labelKey} className={`flex items-center ${i < steps.length - 1 ? 'flex-1' : ''}`}>
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStep?.(i)}
              className={`flex items-center gap-2.5 ${clickable ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition ${
                  done
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : active
                      ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                      : 'border-themed text-muted'
                }`}
              >
                {done ? <IconBase name="check" size={16} strokeWidth={2.5} /> : i + 1}
              </span>
              <span
                className={`hidden text-sm font-medium sm:block ${
                  active ? 'text-heading' : done ? 'text-body' : 'text-muted'
                }`}
              >
                {t(labelKey)}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span className={`mx-3 h-px flex-1 ${done ? 'bg-brand-500' : 'bg-[color:var(--tx-border)]'}`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
