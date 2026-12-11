import { beforeEach, describe, expect, it } from 'vitest'
import type { ExamResult } from './types'
import { clearResults, formatResultId, loadResult, loadResults, saveResult } from './storage'

// テスト環境は node のため、DOM 環境の依存を増やさず最小の Storage を差し込む
class MemoryStorage {
  private m = new Map<string, string>()
  getItem(k: string) {
    return this.m.get(k) ?? null
  }
  setItem(k: string, v: string) {
    this.m.set(k, v)
  }
  removeItem(k: string) {
    this.m.delete(k)
  }
}

const result = (id: string, examCode: ExamResult['examCode'] = 'ccao-f'): ExamResult => ({
  id,
  examCode,
  startedAt: '2026-12-11T11:00:00.000Z',
  finishedAt: '2026-12-11T11:10:00.000Z',
  total: 10,
  correct: 7,
  items: [],
})

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { value: new MemoryStorage(), configurable: true })
})

describe('storage', () => {
  it('毎回新規に追記され、ID で取得できる', () => {
    saveResult(result('20261211200000'))
    saveResult(result('20261211201500'))
    expect(loadResults('ccao-f').map((r) => r.id)).toEqual(['20261211200000', '20261211201500'])
    expect(loadResult('ccao-f', '20261211201500')?.correct).toBe(7)
  })

  it('一括削除は指定した試験種別のみ', () => {
    saveResult(result('1', 'ccao-f'))
    saveResult(result('2', 'ccar-f'))
    clearResults('ccao-f')
    expect(loadResults('ccao-f')).toEqual([])
    expect(loadResults('ccar-f')).toHaveLength(1)
  })

  it('壊れた値は空配列として扱う', () => {
    localStorage.setItem('cce:results:ccao-f', '{broken')
    expect(loadResults('ccao-f')).toEqual([])
  })

  it('開始日時 ID は YYYYMMDDHHmmss', () => {
    expect(formatResultId(new Date(2026, 0, 2, 3, 4, 5))).toBe('20260102030405')
  })
})
