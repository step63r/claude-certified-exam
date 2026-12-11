import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getExam } from '@/data/exams'
import { getQuestions } from '@/data/questions'
import { clearResults, formatDateTime, loadResults } from '@/lib/storage'
import { QUESTION_COUNTS, type QuestionCount } from '@/lib/types'
import { NotFound } from './NotFound'

export function ExamPage() {
  const { code } = useParams()
  const exam = getExam(code)
  const navigate = useNavigate()
  const [count, setCount] = useState<QuestionCount>(10)
  const [results, setResults] = useState(() => (exam ? loadResults(exam.code) : []))

  if (!exam) return <NotFound message="指定された試験は存在しません。" />

  const poolSize = getQuestions(exam.code).length

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge>{exam.label}</Badge>
        <h1 className="text-2xl font-semibold tracking-tight">{exam.nameJa}</h1>
        <p className="text-sm text-muted-foreground">{exam.name}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">試験を開始</CardTitle>
          <CardDescription>問題数を選んでください（問題プール {poolSize} 問）。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {QUESTION_COUNTS.map((n) => (
              <Button
                key={n}
                variant={n === count ? 'default' : 'outline'}
                disabled={n > poolSize}
                onClick={() => setCount(n)}
              >
                {n} 問
              </Button>
            ))}
          </div>
          <Button size="lg" disabled={count > poolSize} onClick={() => navigate(`/exam/${exam.code}/session?count=${count}`)}>
            {count} 問で開始
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">出題範囲</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y text-sm">
            {exam.domains.map((d) => (
              <li key={d.id} className="flex items-start justify-between gap-4 py-2">
                <span>
                  {d.id}. {d.nameJa}
                  <span className="block text-xs text-muted-foreground">{d.name}</span>
                </span>
                <span className="tabular-nums text-muted-foreground">{d.weight}%</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">受験履歴（{results.length} 件）</CardTitle>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={results.length === 0}>
                <Trash2 />
                すべて削除
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{exam.label} の受験履歴をすべて削除しますか？</AlertDialogTitle>
                <AlertDialogDescription>
                  この端末に保存された {results.length} 件の結果が削除されます。元に戻せません。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>キャンセル</AlertDialogCancel>
                <AlertDialogAction
                  variant="destructive"
                  onClick={() => {
                    clearResults(exam.code)
                    setResults([])
                  }}
                >
                  削除する
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground">まだ受験履歴はありません。</p>
          ) : (
            <ul className="divide-y text-sm">
              {[...results].reverse().map((r) => {
                const rate = Math.round((r.correct / r.total) * 100)
                return (
                  <li key={r.id}>
                    <Link
                      to={`/exam/${exam.code}/result/${r.id}`}
                      className="flex items-center justify-between gap-4 py-2 hover:underline"
                    >
                      <span className="tabular-nums">{formatDateTime(r.startedAt)}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {r.correct}/{r.total}（{rate}%）
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
