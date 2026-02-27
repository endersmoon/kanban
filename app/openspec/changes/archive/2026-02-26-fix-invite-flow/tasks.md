## 1. Fix post-auth redirect in SignInPage

- [x] 1.1 Import `useLocation` from `react-router-dom` in `src/pages/sign-in-page.tsx`
- [x] 1.2 Read `location.state` and extract `from` (type: `string | undefined`)
- [x] 1.3 After successful sign-in, replace `navigate('/dashboard')` with `navigate(from ?? '/dashboard')`

## 2. Fix post-auth redirect in SignUpPage

- [x] 2.1 Import `useLocation` from `react-router-dom` in `src/pages/sign-up-page.tsx`
- [x] 2.2 Read `location.state` and extract `from` (type: `string | undefined`)
- [x] 2.3 After successful sign-up, replace `navigate('/onboarding')` with `navigate(from ?? '/onboarding')`

## 3. Fix multiple-invocation bug in InvitePage

- [x] 3.1 Add a `hasTriggered` ref (`useRef(false)`) in `src/pages/invite-page.tsx`
- [x] 3.2 Inside the `useEffect`, set `hasTriggered.current = true` before calling `acceptMutation.mutate(token)`, and guard with `if (hasTriggered.current) return`
- [x] 3.3 Remove `acceptMutation` from the `useEffect` dependency array, keeping only `[token, user]`
