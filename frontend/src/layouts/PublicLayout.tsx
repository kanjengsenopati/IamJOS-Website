import { Outlet } from 'react-router-dom'
import { PublicHeader } from '@/shared/components/layout/PublicHeader'
import { PublicFooter } from '@/shared/components/layout/PublicFooter'

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicHeader />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  )
}
