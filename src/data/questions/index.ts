import type { ExamCode, Question } from '@/lib/types'

// 単元ごとのファイル（questions/<exam>/d<N>.json）を試験コード単位に束ねる。
// eager 読み込みにしているのは、全500問でも数百KB程度で、結果画面の再構成に全問題が同期的に必要なため。
const modules = import.meta.glob<Question[]>('./*/d*.json', { eager: true, import: 'default' })

const byExam = new Map<string, Question[]>()
for (const [path, questions] of Object.entries(modules)) {
  const code = path.split('/')[1]
  byExam.set(code, [...(byExam.get(code) ?? []), ...questions])
}

const byId = new Map<string, Question>()
for (const questions of byExam.values()) {
  for (const q of questions) byId.set(q.id, q)
}

export function getQuestions(code: ExamCode): Question[] {
  return byExam.get(code) ?? []
}

export function getQuestion(id: string): Question | undefined {
  return byId.get(id)
}
