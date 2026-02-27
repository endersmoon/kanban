# src/

Root of the React application.

## Key Files

- `main.tsx` — Mounts `<App>` inside `QueryClientProvider` + `AuthProvider` + `BrowserRouter`
- `App.tsx` — All route definitions (React Router v7 `<Routes>`)

## Directory Overview

| Dir | Responsibility |
|-----|---------------|
| `components/` | Reusable and feature-specific React components |
| `contexts/` | React context providers (auth only) |
| `hooks/` | Custom hooks (Supabase Realtime, presence) |
| `lib/` | Data layer, utilities, domain types |
| `pages/` | Top-level route components |
| `assets/` | Static assets (images, SVG) |

## Route Structure

```
/sign-in              → SignInPage
/sign-up              → SignUpPage
/invite/:token        → InvitePage          (auth required)
/onboarding           → OnboardingPage      (auth required)
/dashboard            → DashboardPage       (auth required)
/boards/:boardId      → BoardPage           (auth required)
  cards/:cardId       → CardDetailModal     (nested Outlet overlay)
*                     → redirect /dashboard
```

## Path Aliases

Both `@/` and `~/` resolve to `src/`. They are interchangeable; prefer `@/` for new code.
