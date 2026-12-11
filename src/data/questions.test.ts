import { describe, expect, it } from 'vitest'
import { EXAMS } from './exams'
import { getQuestions } from './questions'

const POOL_SIZE = 100

describe.each(EXAMS)('問題バンク $label', (exam) => {
  const questions = getQuestions(exam.code)

  it(`${POOL_SIZE}問あり、単元別の問題数が配点と一致する`, () => {
    expect(questions).toHaveLength(POOL_SIZE)
    for (const d of exam.domains) {
      expect(questions.filter((q) => q.domain === d.id).length, `単元${d.id}`).toBe(d.weight)
    }
  })

  it('ID が一意で、試験コード・単元と整合する', () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    for (const q of questions) {
      expect(q.id.startsWith(`${exam.code}-d${q.domain}-`), q.id).toBe(true)
    }
  })

  it('各問が4択・正解添字が範囲内・必須文言が空でない・skill がブループリントに存在', () => {
    for (const q of questions) {
      const domain = exam.domains.find((d) => d.id === q.domain)
      expect(domain, q.id).toBeDefined()
      expect(domain!.skills, q.id).toContain(q.skill)
      expect(q.choices, q.id).toHaveLength(4)
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id).toBe(true)
      expect(q.stem.trim(), q.id).not.toBe('')
      expect(q.explanation.trim(), q.id).not.toBe('')
      for (const c of q.choices) {
        expect(c.text.trim(), q.id).not.toBe('')
        expect(c.rationale.trim(), q.id).not.toBe('')
      }
      expect(new Set(q.choices.map((c) => c.text)).size, q.id).toBe(4)
      if (q.scenario !== undefined) {
        expect(exam.scenarios?.some((s) => s.id === q.scenario), q.id).toBe(true)
      }
    }
  })

  it('正解位置が極端に偏っていない（各位置 15%〜35%）', () => {
    if (questions.length < 20) return
    for (let pos = 0; pos < 4; pos++) {
      const share = questions.filter((q) => q.answer === pos).length / questions.length
      expect(share, `位置${pos}`).toBeGreaterThanOrEqual(0.15)
      expect(share, `位置${pos}`).toBeLessThanOrEqual(0.35)
    }
  })

  it('正解の選択肢が最長である問題が半数以下（「最も長い選択肢を選ぶ」で解けないこと）', () => {
    if (questions.length < 20) return
    const longest = questions.filter((q) => {
      const lens = q.choices.map((c) => c.text.length)
      return lens.every((len, i) => i === q.answer || lens[q.answer] > len)
    }).length
    expect(longest / questions.length).toBeLessThanOrEqual(0.5)
  })

  it('正解の選択肢が最短である問題も一定数ある（「最も短い選択肢を外す」で絞れないこと）', () => {
    if (questions.length < 20) return
    const shortest = questions.filter((q) => {
      const lens = q.choices.map((c) => c.text.length)
      return lens.every((len, i) => i === q.answer || lens[q.answer] < len)
    }).length
    expect(shortest / questions.length).toBeGreaterThanOrEqual(0.05)
  })
})
