import { describe, expect, it } from 'vitest'
import { EXAMS } from '@/data/exams'
import { QUESTION_COUNTS, type Question } from './types'
import { allocateByWeight, buildSession } from './allocate'

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32
    return seed / 2 ** 32
  }
}

function fakePool(domains: { id: number; weight: number }[]): Question[] {
  return domains.flatMap((d) =>
    Array.from({ length: d.weight }, (_, i) => ({
      id: `d${d.id}-${i}`,
      domain: d.id,
      skill: 's',
      stem: 'q',
      choices: [0, 1, 2, 3].map((n) => ({ text: `c${n}`, rationale: 'r' })),
      answer: 0,
      explanation: 'e',
    })),
  )
}

describe('allocateByWeight', () => {
  for (const exam of EXAMS) {
    for (const n of QUESTION_COUNTS) {
      it(`${exam.label} ${n}問: 合計が一致し、各単元が配点比±1以内`, () => {
        for (let s = 1; s <= 20; s++) {
          const alloc = allocateByWeight(exam.domains, n, undefined, seeded(s))
          expect([...alloc.values()].reduce((a, b) => a + b, 0)).toBe(n)
          for (const d of exam.domains) {
            const exact = (n * d.weight) / 100
            expect(Math.abs(alloc.get(d.id)! - exact)).toBeLessThan(1)
          }
        }
      })
    }
  }

  it('同値の剰余はランダムに割り振られ、特定単元が常に落ちることはない', () => {
    const exam = EXAMS.find((e) => e.code === 'ccdv-f')!
    // 10問だと 8% の単元 (Claude Code / Security) は 0.8 で剰余同値になる
    const seen = new Set<number>()
    for (let s = 1; s <= 50; s++) {
      const alloc = allocateByWeight(exam.domains, 10, undefined, seeded(s))
      for (const [id, c] of alloc) if (c > 0) seen.add(id)
    }
    expect(seen.size).toBe(exam.domains.length)
  })

  it('プールが不足する単元の不足分は他単元へ回す', () => {
    const exam = EXAMS[0]
    const alloc = allocateByWeight(exam.domains, 50, (id) => (id === 2 ? 3 : 100), seeded(1))
    expect(alloc.get(2)).toBe(3)
    expect([...alloc.values()].reduce((a, b) => a + b, 0)).toBe(50)
  })
})

describe('buildSession', () => {
  it('重複なしで指定数を出題し、選択肢順は 0..3 の並べ替え', () => {
    for (const exam of EXAMS) {
      const pool = fakePool(exam.domains)
      for (const n of QUESTION_COUNTS) {
        const items = buildSession(exam.domains, pool, n, seeded(n))
        expect(items).toHaveLength(n)
        expect(new Set(items.map((i) => i.questionId)).size).toBe(n)
        for (const it of items) expect([...it.choiceOrder].sort()).toEqual([0, 1, 2, 3])
      }
    }
  })
})
