import type { ExamCode, ExamResult } from './types'

const keyOf = (code: ExamCode) => `cce:results:${code}`

const pad = (n: number, w = 2) => String(n).padStart(w, '0')

export function formatResultId(d: Date): string {
  return (
    `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}` +
    `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  )
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function loadResults(code: ExamCode): ExamResult[] {
  try {
    const raw = localStorage.getItem(keyOf(code))
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ExamResult[]) : []
  } catch {
    // 手動編集などで壊れた値があっても画面全体を落とさない
    return []
  }
}

export function loadResult(code: ExamCode, id: string): ExamResult | undefined {
  return loadResults(code).find((r) => r.id === id)
}

export function saveResult(result: ExamResult): void {
  const results = loadResults(result.examCode)
  localStorage.setItem(keyOf(result.examCode), JSON.stringify([...results, result]))
}

export function clearResults(code: ExamCode): void {
  localStorage.removeItem(keyOf(code))
}
