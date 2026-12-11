import { Link, useParams } from 'react-router'
import { CheckCircle2, XCircle } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { QuestionReview } from '@/components/QuestionReview'
import { getExam } from '@/data/exams'
import { getQuestion } from '@/data/questions'
import { formatDateTime, loadResult } from '@/lib/storage'
import { NotFound } from './NotFound'

export function ResultPage() {
  const { code, id } = useParams()
  const exam = getExam(code)
  const result = exam && id ? loadResult(exam.code, id) : undefined

  if (!exam) return <NotFound message="指定された試験は存在しません。" />
  if (!result) return <NotFound message="受験結果が見つかりません（削除された可能性があります）。" />

  const rate = Math.round((result.correct / result.total) * 100)
  const byDomain = exam.domains
    .map((d) => {
      const items = result.items.filter((it) => getQuestion(it.questionId)?.domain === d.id)
      return { domain: d, total: items.length, correct: items.filter((it) => it.isCorrect).length }
    })
    .filter((row) => row.total > 0)

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge>{exam.label}</Badge>
        <h1 className="text-2xl font-semibold tracking-tight">試験結果</h1>
        <p className="text-sm text-muted-foreground">
          開始 {formatDateTime(result.startedAt)} ／ 終了 {formatDateTime(result.finishedAt)}
        </p>
      </div>

      <Card>
        <CardContent className="grid grid-cols-2 gap-4 pt-6 text-center">
          <div>
            <p className="text-sm text-muted-foreground">正解数 / 問題数</p>
            <p className="text-3xl font-semibold tabular-nums">
              {result.correct} / {result.total}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">正解率</p>
            <p className="text-3xl font-semibold tabular-nums">{rate}%</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">単元別の正解率</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {byDomain.map(({ domain, total, correct }) => (
            <div key={domain.id} className="space-y-1 text-sm">
              <div className="flex justify-between gap-4">
                <span>
                  {domain.id}. {domain.nameJa}
                </span>
                <span className="shrink-0 tabular-nums text-muted-foreground">
                  {correct}/{total}（{Math.round((correct / total) * 100)}%）
                </span>
              </div>
              <Progress value={(correct / total) * 100} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">正誤一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple">
            {result.items.map((it, i) => {
              const q = getQuestion(it.questionId)
              return (
                <AccordionItem key={`${it.questionId}-${i}`} value={String(i)}>
                  <AccordionTrigger className="gap-3 text-left">
                    <span className="flex items-start gap-2">
                      {it.isCorrect ? (
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                      ) : (
                        <XCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
                      )}
                      <span className="line-clamp-2 font-normal">
                        問{i + 1}. {q ? q.stem : '（問題データなし）'}
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    {q ? (
                      <div className="space-y-4">
                        <p className="whitespace-pre-wrap leading-relaxed">{q.stem}</p>
                        <QuestionReview question={q} choiceOrder={it.choiceOrder} selected={it.selected} />
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">この問題は問題データから削除されています（ID: {it.questionId}）。</p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              )
            })}
          </Accordion>
        </CardContent>
      </Card>

      <div className="flex flex-wrap justify-between gap-2">
        <Button asChild variant="outline">
          <Link to={`/exam/${exam.code}`}>試験トップへ</Link>
        </Button>
        <Button asChild>
          <Link to={`/exam/${exam.code}/session?count=${result.total}`}>同じ問題数でもう一度</Link>
        </Button>
      </div>
    </div>
  )
}
