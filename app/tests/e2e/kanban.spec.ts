import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const supabaseUrl = process.env.VITE_SUPABASE_URL ?? 'http://127.0.0.1:54321'
const supabaseAnonKey =
  process.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
const password = 'Passw0rd!12345'

type Fixture = {
  ownerEmail: string
  memberEmail: string
  boardId: string
  boardName: string
}

async function ensureSignedIn(email: string) {
  const client = createClient(supabaseUrl, supabaseAnonKey)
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

async function createFixture(): Promise<Fixture> {
  const stamp = Date.now()
  const ownerEmail = `owner-${stamp}@example.com`
  const memberEmail = `member-${stamp}@example.com`

  const owner = await ensureSignedIn(ownerEmail)
  const member = await ensureSignedIn(memberEmail)

  const ownerUser = await owner.auth.getUser()
  const memberUser = await member.auth.getUser()

  const workspace = await owner.rpc('create_workspace_with_owner', {
    workspace_name: `ws-${stamp}`,
  })
  if (workspace.error) throw workspace.error

  const boardName = `board-${stamp}`
  const board = await owner
    .from('boards')
    .insert({
      workspace_id: workspace.data,
      name: boardName,
      created_by: ownerUser.data.user.id,
    })
    .select('id')
    .single()
  if (board.error) throw board.error

  const todo = await owner
    .from('columns')
    .insert({
      board_id: board.data.id,
      name: 'Todo',
      position: 1000,
    })
    .select('id')
    .single()
  if (todo.error) throw todo.error

  const inProgress = await owner
    .from('columns')
    .insert({
      board_id: board.data.id,
      name: 'In Progress',
      position: 2000,
    })
    .select('id')
    .single()
  if (inProgress.error) throw inProgress.error

  const firstCard = await owner.from('cards').insert({
    board_id: board.data.id,
    column_id: todo.data.id,
    created_by: ownerUser.data.user.id,
    title: 'Initial card',
    position: 1000,
  })
  if (firstCard.error) throw firstCard.error

  const inviteToken = `invite-${stamp}`
  const setInvite = await owner
    .from('workspaces')
    .update({ invite_token: inviteToken })
    .eq('id', workspace.data)
  if (setInvite.error) throw setInvite.error

  const acceptInvite = await member.rpc('accept_workspace_invite', {
    invite: inviteToken,
  })
  if (acceptInvite.error) throw acceptInvite.error

  if (!memberUser.data.user?.id) {
    throw new Error('Member user missing')
  }

  return {
    ownerEmail,
    memberEmail,
    boardId: board.data.id,
    boardName,
  }
}

async function signInAndOpenBoard(page: Page, email: string, boardId: string, boardName: string) {
  await page.goto('/sign-in')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL('**/dashboard')
  await page.goto(`/boards/${boardId}`)
  // Board name is in an inline-edit button in the board header
  await expect(page.getByRole('button', { name: boardName })).toBeVisible()
}

test.describe.serial('kanban runtime e2e', () => {
  let fixture: Fixture

  test.beforeAll(async () => {
    fixture = await createFixture()
  })

  test('15.4 keyboard navigation end-to-end', async ({ page }) => {
    await signInAndOpenBoard(page, fixture.ownerEmail, fixture.boardId, fixture.boardName)

    // Move card via keyboard arrow key
    const initialCard = page
      .locator('button[draggable="true"]')
      .filter({ hasText: 'Initial card' })
      .first()
    await initialCard.focus()
    await page.keyboard.press('ArrowRight')

    const inProgressSection = page.getByLabel('In Progress')
    await expect(inProgressSection.getByText('Initial card')).toBeVisible()

    // Move column via column menu: click "..." button in Todo column header, then Move right
    const todoSection = page.getByLabel('Todo')
    const columnMenuButton = todoSection.getByRole('button', { name: 'Column menu' })
    await columnMenuButton.click()
    await page.getByRole('menuitem', { name: 'Move right' }).click()

    await expect
      .poll(async () => (await page.locator('h2[id^="column-"]').allTextContents())[0])
      .toBe('In Progress')
  })

  test('15.5 realtime sync across two sessions', async ({ browser }) => {
    const ownerContext = await browser.newContext()
    const memberContext = await browser.newContext()
    const ownerPage = await ownerContext.newPage()
    const memberPage = await memberContext.newPage()

    await signInAndOpenBoard(ownerPage, fixture.ownerEmail, fixture.boardId, fixture.boardName)
    await signInAndOpenBoard(memberPage, fixture.memberEmail, fixture.boardId, fixture.boardName)

    const cardName = `Realtime ${Date.now()}`

    // New card creation uses "+ Add a card" link-style button + textarea
    const todoSection = ownerPage.getByLabel('Todo')
    await todoSection.getByText('+ Add a card').click()
    await todoSection.getByPlaceholder('Card title...').fill(cardName)
    await todoSection.getByRole('button', { name: 'Add card' }).click()

    await expect(memberPage.getByText(cardName)).toBeVisible({ timeout: 15_000 })

    await ownerContext.close()
    await memberContext.close()
  })

  test('15.6 presence join/leave across two sessions', async ({ browser }) => {
    const ownerContext = await browser.newContext()
    const memberContext = await browser.newContext()
    const ownerPage = await ownerContext.newPage()
    const memberPage = await memberContext.newPage()

    await signInAndOpenBoard(ownerPage, fixture.ownerEmail, fixture.boardId, fixture.boardName)
    await signInAndOpenBoard(memberPage, fixture.memberEmail, fixture.boardId, fixture.boardName)

    // Presence avatars in board header still use title attribute from PresenceAvatars component
    await expect(ownerPage.locator(`[title="${fixture.memberEmail}"]`)).toBeVisible({
      timeout: 15_000,
    })
    await expect(memberPage.locator(`[title="${fixture.ownerEmail}"]`)).toBeVisible({
      timeout: 15_000,
    })

    await memberContext.close()

    await expect(ownerPage.getByText('No other viewers')).toBeVisible({ timeout: 15_000 })
    await ownerContext.close()
  })

  test('15.7 card detail modal opens on card click, URL updates, closes on Escape', async ({ page }) => {
    await signInAndOpenBoard(page, fixture.ownerEmail, fixture.boardId, fixture.boardName)

    // Click on a card to open the modal
    await page.getByText('Initial card').first().click()

    // URL should update to card detail route
    await expect(page).toHaveURL(/\/boards\/.+\/cards\/.+/)

    // Modal should be visible
    await expect(page.getByRole('dialog')).toBeVisible()

    // Close with Escape
    await page.keyboard.press('Escape')
    await expect(page).toHaveURL(/\/boards\/[^/]+$/)
    await expect(page.getByRole('dialog')).not.toBeVisible()
  })

  test('15.8 board background color selection', async ({ page }) => {
    await signInAndOpenBoard(page, fixture.ownerEmail, fixture.boardId, fixture.boardName)

    // Open board menu
    await page.getByRole('button', { name: 'Board menu' }).click()
    await page.getByRole('menuitem', { name: 'Change background' }).click()

    // Color swatch should appear
    await expect(page.getByTitle('Blue')).toBeVisible()

    // Select blue color
    await page.getByTitle('Blue').click()

    // Board background should update (check the main element has a style)
    await expect(page.locator('main[style*="background-color"]')).toBeVisible()
  })
})
