import { useCallback, useEffect, useState } from 'react'
import { useBlocker, useNavigate, useParams, useSearchParams } from 'react-router'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { QuestionReview } from '@/components/QuestionReview'
import { getExam } from '@/data/exams'
import { getQuestion, getQuestions } from '@/data/questions'
import { buildSession } from '@/lib/allocate'
import { formatResultId, saveResult } from '@/lib/storage'
import { CHOICE_LABELS, QUESTION_COUNTS, type AnsweredItem, type Exam, type SessionItem } from '@/lib/types'
import { NotFound } from './NotFound'

export function SessionPage() {
  const { code } = useParams()
  const [params] = useSearchParams()
  const exam = getExam(code)
  const count = Number(params.get('count'))

  if (!exam) return <NotFound message="指定された試験は存在しません。" />
  if (!(QUESTION_COUNTS as readonly number[]).includes(count) || count > getQuestions(exam.code).length) {
    return <NotFound message="問題数の指定が不正です。" />
  }
  return <Session exam={exam} count={count} />
}

function Session({ exam, count }: { exam: Exam; count: number }) {
  const navigate = useNavigate()
  const [startedAt] = useState(() => new Date())
  const [items] = useState<SessionItem[]>(() => buildSession(exam.domains, getQuestions(exam.code), count))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnsweredItem[]>([])
  const [finished, setFinished] = useState(false)

  const item = items[index]
  const question = getQuestion(item.questionId)!
  const answered = answers[index]
  const isLast = index === items.length - 1
  const domain = exam.domains.find((d) => d.id === question.domain)
  const scenario = exam.scenarios?.find((s) => s.id === question.scenario)

  // 試験途中の離脱は結果を保存しないため、ページ遷移とタブ閉じの両方で確認する
  const blocker = useBlocker(!finished && answers.length > 0)
  useEffect(() => {
    if (finished) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [finished])

  const select = useCallback(
    (displayIndex: number) => {
      if (answered) return
      const selected = item.choiceOrder[displayIndex]
      setAnswers((prev) => [...prev, { ...item, selected, isCorrect: selected === question.answer }])
    },
    [answered, item, question.answer],
  )

  const finish = useCallback(() => {
    const result = {
      id: formatResultId(startedAt),
      examCode: exam.code,
      startedAt: startedAt.toISOString(),
      finishedAt: new Date().toISOString(),
      total: answers.length,
      correct: answers.filter((a) => a.isCorrect).length,
      items: answers,
    }
    saveResult(result)
    setFinished(true)
  }, [answers, exam.code, startedAt])

  useEffect(() => {
    // finish() の state 更新が反映されてから遷移しないと useBlocker に止められる
    if (finished) navigate(`/exam/${exam.code}/result/${formatResultId(startedAt)}`, { replace: true })
  }, [finished, navigate, exam.code, startedAt])

  const next = useCallback(() => {
    if (!answered) return
    if (isLast) {
      finish()
    } else {
      setIndex((i) => i + 1)
      window.scrollTo({ top: 0 })
    }
  }, [answered, isLast, finish])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || blocker.state === 'blocked') return
      const n = Number(e.key)
      if (n >= 1 && n <= item.choiceOrder.length) select(n - 1)
      else if (e.key === 'Enter') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [select, next, item.choiceOrder.length, blocker.state])

  const correctSoFar = answers.filter((a) => a.isCorrect).length

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">
            {exam.label}　問題 {index + 1} / {items.length}
          </span>
          <span className="tabular-nums text-muted-foreground">
            正解 {correctSoFar} / 回答 {answers.length}
          </span>
        </div>
        <Progress value={(answers.length / items.length) * 100} />
      </div>

      <Card>
        <CardHeader className="space-y-2">
          {/* min-w-0 がないと、折り返さないバッジの幅に合わせてカードの列が広がり、問題文まで見切れる */}
          <div className="flex min-w-0 flex-wrap gap-2">
            {domain && (
              <Badge variant="secondary" className="max-w-full">
                <span className="truncate">
                  単元{domain.id}: {domain.nameJa}
                </span>
              </Badge>
            )}
            {scenario && (
              <Badge variant="outline" className="max-w-full">
                <span className="truncate">シナリオ: {scenario.nameJa}</span>
              </Badge>
            )}
          </div>
          <p className="whitespace-pre-wrap leading-relaxed">{question.stem}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {answered ? (
            <QuestionReview question={question} choiceOrder={item.choiceOrder} selected={answered.selected} />
          ) : (
            <div className="grid gap-2">
              {item.choiceOrder.map((orig, i) => (
                <button
                  key={orig}
                  type="button"
                  onClick={() => select(i)}
                  className="flex items-start gap-2 rounded-lg border p-3 text-left text-sm leading-relaxed transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <span className="font-semibold">{CHOICE_LABELS[i]}.</span>
                  <span className="flex-1">{question.choices[orig].text}</span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate(`/exam/${exam.code}`)}>
          中断する
        </Button>
        <Button size="lg" disabled={!answered} onClick={next}>
          {isLast ? '結果を見る' : '次の問題へ'}
        </Button>
      </div>
      <p className="text-right text-xs text-muted-foreground">キーボード: 1〜4 で回答、Enter で次へ</p>

      <AlertDialog open={blocker.state === 'blocked'}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>試験を中断しますか？</AlertDialogTitle>
            <AlertDialogDescription>途中で終了した試験の結果は保存されません。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.reset?.()}>続ける</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => blocker.proceed?.()}>
              中断する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
