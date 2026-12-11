import { CheckCircle2, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CHOICE_LABELS, type Question } from '@/lib/types'

interface Props {
  question: Question
  choiceOrder: number[]
  selected: number
}

/** 回答後の正誤・解説表示。試験中の即時フィードバックと結果画面の両方で使う */
export function QuestionReview({ question, choiceOrder, selected }: Props) {
  const isCorrect = selected === question.answer
  return (
    <div className="space-y-4">
      <div
        className={cn(
          'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold',
          isCorrect ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700',
        )}
      >
        {isCorrect ? <CheckCircle2 className="size-5" /> : <XCircle className="size-5" />}
        {isCorrect ? '正解' : `不正解（正解は ${CHOICE_LABELS[choiceOrder.indexOf(question.answer)]}）`}
      </div>

      <div className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed">
        <p className="mb-1 font-semibold">解説</p>
        <p className="whitespace-pre-wrap">{question.explanation}</p>
      </div>

      <ul className="space-y-2">
        {choiceOrder.map((orig, i) => {
          const choice = question.choices[orig]
          const correct = orig === question.answer
          const chosen = orig === selected
          return (
            <li
              key={orig}
              className={cn(
                'rounded-lg border p-3 text-sm leading-relaxed',
                correct && 'border-emerald-300 bg-emerald-50/60',
                chosen && !correct && 'border-red-300 bg-red-50/60',
              )}
            >
              <div className="flex items-start gap-2">
                <span className="font-semibold">{CHOICE_LABELS[i]}.</span>
                <div className="flex-1 space-y-1">
                  <p>
                    {choice.text}
                    {correct && <span className="ml-2 text-xs font-semibold text-emerald-700">正解</span>}
                    {chosen && <span className="ml-2 text-xs font-semibold text-muted-foreground">あなたの回答</span>}
                  </p>
                  <p className="text-muted-foreground">{choice.rationale}</p>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
