import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFound({ message = 'ページが見つかりません。' }: { message?: string }) {
  return (
    <div className="space-y-4 py-16 text-center">
      <p className="text-muted-foreground">{message}</p>
      <Button asChild variant="outline">
        <Link to="/">トップへ戻る</Link>
      </Button>
    </div>
  )
}
