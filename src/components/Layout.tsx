import { Link, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4">
          <Link to="/" className="font-semibold tracking-tight">
            Claude 認定試験 模擬試験
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-3xl px-4 pb-8 text-xs text-muted-foreground">
        問題は各 Exam Guide の出題範囲をもとに Claude が作成した非公式のオリジナル問題です。内容の正確性は保証されません。
      </footer>
    </div>
  )
}
