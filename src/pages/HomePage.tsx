import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EXAMS } from '@/data/exams'
import { getQuestions } from '@/data/questions'
import { loadResults } from '@/lib/storage'

export function HomePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">試験を選択</h1>
        <p className="text-sm text-muted-foreground">各単元の出題比率は公式ブループリントに準拠しています。</p>
      </div>
      <div className="grid gap-4">
        {EXAMS.map((exam) => {
          const results = loadResults(exam.code)
          const latest = results.at(-1)
          return (
            <Link key={exam.code} to={`/exam/${exam.code}`} className="block">
              <Card className="transition-colors hover:bg-muted/50">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge>{exam.label}</Badge>
                    <span className="text-xs text-muted-foreground">問題数 {getQuestions(exam.code).length}</span>
                  </div>
                  <CardTitle className="text-base">{exam.nameJa}</CardTitle>
                  <CardDescription>
                    {exam.description}
                    <span className="mt-2 block text-xs">
                      受験回数 {results.length} 回
                      {latest && ` ／ 前回 ${latest.correct}/${latest.total}（${Math.round((latest.correct / latest.total) * 100)}%）`}
                    </span>
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
