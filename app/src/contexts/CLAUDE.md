# src/contexts/

React context providers.

## auth-context.tsx

Provides `{ user, session, loading }` to the entire app via `AuthProvider`.

- Wraps `supabase.auth.onAuthStateChange` so all components stay in sync with the Supabase session.
- `loading: true` during the initial session check — components should gate rendering on this to avoid flashes.
- `useAuth()` throws if used outside `<AuthProvider>`.

### Usage

```tsx
const { user, session, loading } = useAuth()
```

`AuthProvider` is mounted in `main.tsx` above the router, so it is available everywhere.
