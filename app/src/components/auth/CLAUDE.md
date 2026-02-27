# src/components/auth/

## Files

- `protected-route.tsx` — Renders a React Router `<Outlet>` when the user is authenticated; redirects to `/sign-in` otherwise. Reads from `useAuth()`. Shows nothing while the auth session is loading to avoid flash-of-unauthenticated content.

## Usage

Wraps all authenticated routes in `App.tsx`:

```tsx
<Route element={<ProtectedRoute />}>
  {/* authenticated routes as children */}
</Route>
```
