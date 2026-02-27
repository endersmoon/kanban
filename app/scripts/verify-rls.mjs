import { createClient } from '@supabase/supabase-js'

const url = 'http://127.0.0.1:54321'
const anonKey = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
const password = 'Passw0rd!12345'

async function auth(email) {
  const client = createClient(url, anonKey)
  await client.auth.signUp({ email, password })
  const signIn = await client.auth.signInWithPassword({ email, password })
  if (signIn.error) throw signIn.error
  return client
}

async function main() {
  const stamp = Date.now()
  const a = await auth(`rls-a-${stamp}@example.com`)
  const b = await auth(`rls-b-${stamp}@example.com`)

  const aWorkspace = await a.rpc('create_workspace_with_owner', {
    workspace_name: `rls-a-${stamp}`,
  })
  if (aWorkspace.error) throw aWorkspace.error

  const bWorkspace = await b.rpc('create_workspace_with_owner', {
    workspace_name: `rls-b-${stamp}`,
  })
  if (bWorkspace.error) throw bWorkspace.error

  const bUser = await b.auth.getUser()
  const bBoard = await b
    .from('boards')
    .insert({
      workspace_id: bWorkspace.data,
      name: `b-board-${stamp}`,
      created_by: bUser.data.user.id,
    })
    .select('id')
    .single()
  if (bBoard.error) throw bBoard.error

  const denied = await a.from('boards').select('id').eq('id', bBoard.data.id)
  if (denied.error) throw denied.error
  if ((denied.data ?? []).length > 0) {
    throw new Error('RLS violation: user A can access user B board')
  }

  console.log('RLS cross-workspace access blocked: OK')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
