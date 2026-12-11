export type ExamCode = 'ccao-f' | 'ccar-f' | 'ccdv-f' | 'ccdv-p' | 'ccar-p'

export interface Domain {
  id: number
  name: string
  nameJa: string
  /** 出題比率（%）。100問プールでは単元別問題数と一致させる */
  weight: number
  skills: string[]
}

export interface Scenario {
  id: number
  name: string
  nameJa: string
}

export interface Exam {
  code: ExamCode
  label: string
  name: string
  nameJa: string
  description: string
  domains: Domain[]
  scenarios?: Scenario[]
}

export interface Choice {
  text: string
  /** 選択肢を表示時にシャッフルするため、正誤の根拠は選択肢ごとに持つ */
  rationale: string
}

export interface Question {
  id: string
  domain: number
  skill: string
  scenario?: number
  stem: string
  choices: Choice[]
  answer: number
  explanation: string
}

export interface SessionItem {
  questionId: string
  /** 表示順 → 元の choices 添字 */
  choiceOrder: number[]
}

export interface AnsweredItem extends SessionItem {
  /** 元の choices 添字 */
  selected: number
  isCorrect: boolean
}

export interface ExamResult {
  /** 開始日時（ローカル時刻 YYYYMMDDHHmmss） */
  id: string
  examCode: ExamCode
  startedAt: string
  finishedAt: string
  total: number
  correct: number
  items: AnsweredItem[]
}

export const QUESTION_COUNTS = [10, 20, 30, 40, 50] as const
export type QuestionCount = (typeof QUESTION_COUNTS)[number]

export const CHOICE_LABELS = ['A', 'B', 'C', 'D'] as const
