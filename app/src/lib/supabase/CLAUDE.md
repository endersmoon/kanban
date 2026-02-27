# src/lib/supabase/

Supabase client and generated database types.

## Files

| File | Purpose |
|------|---------|
| `client.ts` | Singleton `supabase` client created from `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` |
| `types.ts` | Auto-generated DB types — **do not edit** |
| `database.types.ts` | Supplementary/manual DB type helpers if needed |

## client.ts

```ts
import { supabase } from '@/lib/supabase/client'
```

Single import — do not create additional clients. Logs a console warning if env vars are missing (won't throw, to avoid crashing during build).

## Regenerating types.ts

Run after any migration:

```bash
npx supabase gen types typescript --local > src/lib/supabase/types.ts
```

## Environment Variables

Required in `.env.local`:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<key from npx supabase status>
```
