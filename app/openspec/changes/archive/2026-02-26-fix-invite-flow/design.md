## Context

The app uses React Router's `ProtectedRoute` to guard authenticated routes. When an unauthenticated user hits a protected route (e.g. `/invite/:token`), `ProtectedRoute` redirects to `/sign-in` and stores the original path in `location.state.from`. Neither `SignInPage` nor `SignUpPage` reads this state — both hardcode their post-auth navigation destination (`/dashboard` and `/onboarding` respectively), so the user never gets back to the invite link.

A separate bug exists in `InvitePage`: `acceptMutation` (the object returned by `useMutation`) is included in the `useEffect` dependency array. React Query recreates this object on every render when mutation state changes (idle → pending → success). This causes the effect to re-fire after `mutate()` is called, triggering `acceptInvite` a second time.

## Goals / Non-Goals

**Goals:**
- After sign-in, redirect to `location.state.from` if present, otherwise `/dashboard`
- After sign-up, redirect to `location.state.from` if present, otherwise `/onboarding`
- Prevent `InvitePage` from calling `acceptInvite` more than once per page load

**Non-Goals:**
- Token expiration or revocation
- Handling the case where a user already belongs to a workspace (onboarding gate)
- Any changes to the backend `accept_workspace_invite` RPC

## Decisions

**1. Use `location.state.from` for post-auth redirect (React Router pattern)**

`ProtectedRoute` already stores `location.pathname` in `state.from` when redirecting. Reading it in `SignInPage` and `SignUpPage` is the idiomatic React Router approach and requires no new infrastructure.

Alternatives considered:
- `localStorage`: Works across tabs but persists stale values and needs cleanup logic.
- URL query param (`?redirect=/invite/abc`): Visible to the user, requires encoding/decoding, and exposes the token in the browser history.

`location.state.from` is ephemeral (cleared on navigation), scoped to the browser session, and already set by `ProtectedRoute` — no changes needed there.

**2. Remove `acceptMutation` from `useEffect` deps and add a `hasTriggered` ref guard**

The minimal fix is to remove `acceptMutation` from the dep array and keep `[token, user]`. However, since React's StrictMode (double-invocation in dev) and any future re-mount could still cause a second call, a `useRef` flag (`hasTriggered`) that is set to `true` before calling `mutate()` provides a reliable once-per-mount guarantee.

Alternative: check `acceptMutation.isPending || acceptMutation.isSuccess` inside the effect. This works at runtime but is fragile — it reads mutation state that isn't in the dep array, which ESLint's `exhaustive-deps` rule would flag. The `useRef` approach is cleaner and doesn't depend on mutation state.

## Risks / Trade-offs

- **Sign-up + invite interaction**: After sign-up, if `state.from` points to `/invite/:token`, the user skips `/onboarding`. This is correct — accepting an invite gives them a workspace, so onboarding is unnecessary. The `DashboardPage` only redirects to onboarding when `workspaceQuery.data === null`, which won't be the case after a successful invite acceptance.

- **`state.from` could point to a non-invite route**: If a user bookmarks a protected page, signs out, then signs back in, `state.from` could be `/boards/xyz`. Redirecting there is the desired behavior, so this is fine. The fallback to `/dashboard` handles the case where `state.from` is absent.

## Migration Plan

Client-only changes to three files — no database migrations, no API changes, no deployment coordination required. Standard deploy.
