import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthenticatedLayout } from '@/components/authenticated-layout'
import { ProtectedRoute } from '@/components/auth/protected-route'
import { CardDetailModal } from '@/components/board/card-detail-modal'
import { BoardPage } from '@/pages/board-page'
import { DashboardPage } from '@/pages/dashboard-page'
import { InvitePage } from '@/pages/invite-page'
import { OnboardingPage } from '@/pages/onboarding-page'
import { SignInPage } from '@/pages/sign-in-page'
import { SignUpPage } from '@/pages/sign-up-page'

function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/invite/:token" element={<InvitePage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/boards/:boardId" element={<BoardPage />}>
            <Route path="cards/:cardId" element={<CardDetailModal />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
