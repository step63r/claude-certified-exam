import { createHashRouter, RouterProvider } from 'react-router'
import { Layout } from '@/components/Layout'
import { ExamPage } from '@/pages/ExamPage'
import { HomePage } from '@/pages/HomePage'
import { NotFound } from '@/pages/NotFound'
import { ResultPage } from '@/pages/ResultPage'
import { SessionPage } from '@/pages/SessionPage'

// ホスト側の SPA フォールバック設定に依存しないよう、ハッシュルーティングにしている。
// データルーターを使うのは、受験中の離脱確認に useBlocker が必要なため。
const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/exam/:code', element: <ExamPage /> },
      { path: '/exam/:code/session', element: <SessionPage /> },
      { path: '/exam/:code/result/:id', element: <ResultPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
