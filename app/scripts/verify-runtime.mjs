import { createClient } from '@supabase/supabase-js'

const url = 'http://127.0.0.1:54321'
const anonKey = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
const password = 'Passw0rd!12345'

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function ensureSignedIn(email) {
  const client = createClient(url, anonKey)

  const signUp = await client.auth.signUp({ email, password })
  if (signUp.error && !signUp.error.message.toLowerCase().includes('already')) {
    throw signUp.error
  }

  const signIn = await client.auth.signInWithPassword({ email, password })
  if (signIn.error) {
    throw signIn.error
  }

  return client
}

async function main() {
  const stamp = Date.now()
  const userAEmail = `a${stamp}@example.com`
  const userBEmail = `b${stamp}@example.com`

  const userA = await ensureSignedIn(userAEmail)
  const userB = await ensureSignedIn(userBEmail)

  const aWorkspace = await userA.rpc('create_workspace_with_owner', {
    workspace_name: `A-${stamp}`,
  })
  if (aWorkspace.error) throw aWorkspace.error

  const bWorkspace = await userB.rpc('create_workspace_with_owner', {
    workspace_name: `B-${stamp}`,
  })
  if (bWorkspace.error) throw bWorkspace.error

  const aBoard = await userA
    .from('boards')
    .insert({
      workspace_id: aWorkspace.data,
      name: `Board-A-${stamp}`,
      created_by: (await userA.auth.getUser()).data.user.id,
    })
    .select('id')
    .single()
  if (aBoard.error) throw aBoard.error

  const bBoard = await userB
    .from('boards')
    .insert({
      workspace_id: bWorkspace.data,
      name: `Board-B-${stamp}`,
      created_by: (await userB.auth.getUser()).data.user.id,
    })
    .select('id')
    .single()
  if (bBoard.error) throw bBoard.error

  const crossAccess = await userA.from('boards').select('id').eq('id', bBoard.data.id)
  if (crossAccess.error) throw crossAccess.error
  if ((crossAccess.data ?? []).length !== 0) {
    throw new Error('RLS failed: user A can access user B board')
  }

  const userASecond = await ensureSignedIn(userAEmail)

  let realtimeReceived = false
  let realtimeResolve
  const realtimePromise = new Promise((resolve) => {
    realtimeResolve = resolve
  })

  const realtimeChannel = userASecond
    .channel(`verify-realtime-${stamp}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'columns',
        filter: `board_id=eq.${aBoard.data.id}`,
      },
      () => {
        realtimeReceived = true
        realtimeResolve()
      },
    )

  await new Promise((resolve, reject) => {
    realtimeChannel.subscribe((status) => {
      if (status === 'SUBSCRIBED') resolve()
      if (status === 'CHANNEL_ERROR') reject(new Error('Realtime channel error'))
    })
  })

  const insertColumn = await userA.from('columns').insert({
    board_id: aBoard.data.id,
    name: 'Realtime test',
    position: 1000,
  })
  if (insertColumn.error) throw insertColumn.error

  await Promise.race([
    realtimePromise,
    wait(8000).then(() => {
      if (!realtimeReceived) throw new Error('Realtime event not received')
    }),
  ])

  const userAData = await userA.auth.getUser()
  const userBData = await userB.auth.getUser()

  const presenceA = userA.channel(`verify-presence-${stamp}`, {
    config: { presence: { key: userAData.data.user.id } },
  })
  const presenceB = userB.channel(`verify-presence-${stamp}`, {
    config: { presence: { key: userBData.data.user.id } },
  })

  await new Promise((resolve, reject) => {
    presenceA.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceA.track({ id: userAData.data.user.id, name: userAEmail })
        resolve()
      }
      if (status === 'CHANNEL_ERROR') reject(new Error('Presence channel A error'))
    })
  })

  await new Promise((resolve, reject) => {
    presenceB.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await presenceB.track({ id: userBData.data.user.id, name: userBEmail })
        resolve()
      }
      if (status === 'CHANNEL_ERROR') reject(new Error('Presence channel B error'))
    })
  })

  await wait(1500)
  const state = presenceA.presenceState()
  const peers = Object.values(state).flat()
  if (peers.length < 2) {
    throw new Error('Presence sync failed: expected both users in presence state')
  }

  await userA.removeChannel(realtimeChannel)
  await userA.removeChannel(presenceA)
  await userB.removeChannel(presenceB)

  console.log('RLS cross-workspace access blocked: OK')
  console.log('Realtime postgres_changes delivery: OK')
  console.log('Presence join/sync: OK')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
