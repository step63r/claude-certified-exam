import type { Domain, Question, SessionItem } from './types'

export type Rng = () => number

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * 出題数 total を単元の配点比で最大剰余法により整数配分する。
 * 剰余が同値の単元はランダムに順位付けし、少問数のとき特定単元が毎回落ちるのを避ける。
 * 単元のプール数（capacity）を超える分は他の単元へ回す。
 */
export function allocateByWeight(
  domains: readonly Domain[],
  total: number,
  capacity: (domainId: number) => number = () => Infinity,
  rng: Rng = Math.random,
): Map<number, number> {
  const weightSum = domains.reduce((s, d) => s + d.weight, 0)
  const rows = domains.map((d) => {
    const exact = (total * d.weight) / weightSum
    return { id: d.id, count: Math.floor(exact), remainder: exact - Math.floor(exact), tie: rng() }
  })
  let rest = total - rows.reduce((s, r) => s + r.count, 0)
  const order = [...rows].sort((a, b) => b.remainder - a.remainder || a.tie - b.tie)
  for (const r of order) {
    if (rest <= 0) break
    r.count++
    rest--
  }

  for (const r of rows) {
    const cap = capacity(r.id)
    if (r.count > cap) {
      rest += r.count - cap
      r.count = cap
    }
  }
  // プール不足分は、配点の大きい単元から空きのある所へ順に割り振る
  const byWeight = [...rows].sort(
    (a, b) => domains.find((d) => d.id === b.id)!.weight - domains.find((d) => d.id === a.id)!.weight,
  )
  while (rest > 0) {
    const target = byWeight.find((r) => r.count < capacity(r.id))
    if (!target) break
    target.count++
    rest--
  }

  return new Map(rows.map((r) => [r.id, r.count]))
}

export function buildSession(
  domains: readonly Domain[],
  pool: readonly Question[],
  total: number,
  rng: Rng = Math.random,
): SessionItem[] {
  const byDomain = new Map<number, Question[]>()
  for (const q of pool) byDomain.set(q.domain, [...(byDomain.get(q.domain) ?? []), q])

  const allocation = allocateByWeight(domains, total, (id) => byDomain.get(id)?.length ?? 0, rng)
  const picked: Question[] = []
  for (const [id, count] of allocation) {
    picked.push(...shuffle(byDomain.get(id) ?? [], rng).slice(0, count))
  }

  return shuffle(picked, rng).map((q) => ({
    questionId: q.id,
    choiceOrder: shuffle(
      q.choices.map((_, i) => i),
      rng,
    ),
  }))
}
