## Why

The invite flow is broken for unauthenticated users: clicking an invite link redirects to sign-in, but after signing in the user lands on `/dashboard` instead of being returned to the invite URL. A secondary bug causes `acceptInvite` to be called multiple times due to an unstable `useMutation` reference in the `useEffect` dependency array.

## What Changes

- `SignInPage` reads `location.state.from` after successful sign-in and redirects there instead of hardcoding `/dashboard`
- `SignUpPage` does the same — new users following an invite link who need to create an account should also be returned to the invite URL
- `InvitePage` removes `acceptMutation` from the `useEffect` dependency array to prevent the mutation from firing multiple times when mutation state changes

## Capabilities

### New Capabilities
<!-- none — this is a pure bug fix -->

### Modified Capabilities
- `invite-flow`: Fix unauthenticated redirect loop (sign-in doesn't return to invite URL) and multiple-invocation bug in InvitePage useEffect

## Impact

- `src/pages/sign-in-page.tsx` — read `location.state.from` and redirect there after sign-in
- `src/pages/sign-up-page.tsx` — same redirect-back behavior for new user sign-up
- `src/pages/invite-page.tsx` — remove `acceptMutation` from `useEffect` deps
