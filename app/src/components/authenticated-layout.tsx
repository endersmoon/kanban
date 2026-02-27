import { Outlet } from 'react-router-dom'
import { GlobalNavbar } from '@/components/global-navbar'

export function AuthenticatedLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <GlobalNavbar />
      <Outlet />
    </div>
  )
}
