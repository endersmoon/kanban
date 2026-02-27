import { createId } from '@paralleldrive/cuid2'
import type { Board, Card, CardComment, Column, Label, Workspace, WorkspaceMember } from '@/lib/app-types'
import { supabase } from '@/lib/supabase/client'

export async function getCurrentWorkspace(userId: string) {
  const { data, error } = await supabase
    .from('workspace_members')
    .select('workspace_id, role, workspaces(id, name, invite_token)')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }

  if (!data || !data.workspaces) {
    return null
  }

  const workspaceRaw = Array.isArray(data.workspaces)
    ? data.workspaces[0]
    : data.workspaces

  if (!workspaceRaw) {
    return null
  }

  return {
    workspace: workspaceRaw as Workspace,
    role: data.role as WorkspaceMember['role'],
  }
}

export async function createWorkspaceWithOwner(name: string) {
  const { data, error } = await supabase.rpc('create_workspace_with_owner', {
    workspace_name: name,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data as string
}

export async function getWorkspaceMembers(workspaceId: string) {
  const { data, error } = await supabase
    .rpc('get_workspace_members_with_email', { workspace_id_input: workspaceId })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as WorkspaceMember[]
}

export async function generateInviteToken(workspaceId: string) {
  const token = createId()
  const { error } = await supabase
    .from('workspaces')
    .update({ invite_token: token })
    .eq('id', workspaceId)

  if (error) {
    throw new Error(error.message)
  }

  return token
}

export async function acceptInvite(inviteToken: string) {
  const { data, error } = await supabase.rpc('accept_workspace_invite', {
    invite: inviteToken,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data as string
}

export async function getBoards(workspaceId: string) {
  const { data, error } = await supabase
    .from('boards')
    .select('id, name, workspace_id, created_by, created_at, background_color')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Board[]
}

export async function createBoard(params: {
  workspaceId: string
  userId: string
  name: string
  backgroundColor?: string | null
}) {
  const { data, error } = await supabase
    .from('boards')
    .insert({
      workspace_id: params.workspaceId,
      name: params.name,
      created_by: params.userId,
      background_color: params.backgroundColor ?? null,
    })
    .select('id, name, workspace_id, created_by, created_at, background_color')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Board
}

export async function updateBoardBackgroundColor(boardId: string, backgroundColor: string | null) {
  const { error } = await supabase
    .from('boards')
    .update({ background_color: backgroundColor })
    .eq('id', boardId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function renameBoard(boardId: string, name: string) {
  const { error } = await supabase.from('boards').update({ name }).eq('id', boardId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteBoard(boardId: string) {
  const { error } = await supabase.from('boards').delete().eq('id', boardId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function getBoard(boardId: string) {
  const { data, error } = await supabase
    .from('boards')
    .select('id, name, workspace_id, created_by, created_at, background_color')
    .eq('id', boardId)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Board
}

export async function getColumns(boardId: string) {
  const { data, error } = await supabase
    .from('columns')
    .select('id, board_id, name, position, created_at')
    .eq('board_id', boardId)
    .order('position', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Column[]
}

export async function createColumn(params: {
  boardId: string
  name: string
  position: number
}) {
  const { data, error } = await supabase
    .from('columns')
    .insert({
      board_id: params.boardId,
      name: params.name,
      position: params.position,
    })
    .select('id, board_id, name, position, created_at')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Column
}

export async function renameColumn(columnId: string, name: string) {
  const { error } = await supabase.from('columns').update({ name }).eq('id', columnId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteColumn(columnId: string) {
  const { error } = await supabase.from('columns').delete().eq('id', columnId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function moveColumn(columnId: string, position: number) {
  const { error } = await supabase.from('columns').update({ position }).eq('id', columnId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function getCards(boardId: string) {
  const { data, error } = await supabase
    .from('cards')
    .select('id, column_id, board_id, title, description, due_date, position, created_at, created_by')
    .eq('board_id', boardId)
    .order('position', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Card[]
}

export async function createCard(params: {
  boardId: string
  columnId: string
  userId: string
  title: string
  position: number
}) {
  const { data, error } = await supabase
    .from('cards')
    .insert({
      board_id: params.boardId,
      column_id: params.columnId,
      created_by: params.userId,
      title: params.title,
      position: params.position,
    })
    .select('id, column_id, board_id, title, description, due_date, position, created_at, created_by')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Card
}

export async function moveCard(params: {
  cardId: string
  columnId: string
  position: number
}) {
  const { error } = await supabase
    .from('cards')
    .update({
      column_id: params.columnId,
      position: params.position,
    })
    .eq('id', params.cardId)

  if (error) {
    throw new Error(error.message)
  }
}

export async function updateCard(
  cardId: string,
  values: Partial<Pick<Card, 'title' | 'description' | 'due_date'>>,
) {
  const { error } = await supabase.from('cards').update(values).eq('id', cardId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteCard(cardId: string) {
  const { error } = await supabase.from('cards').delete().eq('id', cardId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function rebalanceColumnCardPositions(columnId: string) {
  const { data, error } = await supabase
    .from('cards')
    .select('id, position')
    .eq('column_id', columnId)
    .order('position', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  const cards = data ?? []
  for (const [index, card] of cards.entries()) {
    const next = (index + 1) * 1000
    if (card.position !== next) {
      const { error: updateError } = await supabase
        .from('cards')
        .update({ position: next })
        .eq('id', card.id)
      if (updateError) {
        throw new Error(updateError.message)
      }
    }
  }
}

export async function getLabels(workspaceId: string) {
  const { data, error } = await supabase
    .from('labels')
    .select('id, workspace_id, name, color')
    .eq('workspace_id', workspaceId)
    .order('name', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Label[]
}

export async function createLabel(params: { workspaceId: string; name: string; color: string }) {
  const { data, error } = await supabase
    .from('labels')
    .insert({
      workspace_id: params.workspaceId,
      name: params.name,
      color: params.color,
    })
    .select('id, workspace_id, name, color')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Label
}

export async function renameLabel(labelId: string, name: string) {
  const { error } = await supabase.from('labels').update({ name }).eq('id', labelId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteLabel(labelId: string) {
  const { error } = await supabase.from('labels').delete().eq('id', labelId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function getCardLabelIds(cardId: string) {
  const { data, error } = await supabase.from('card_labels').select('label_id').eq('card_id', cardId)
  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []).map((item) => item.label_id as string)
}

export async function setCardLabel(cardId: string, labelId: string, enabled: boolean) {
  if (enabled) {
    const { error } = await supabase.from('card_labels').insert({ card_id: cardId, label_id: labelId })
    if (error && !error.message.toLowerCase().includes('duplicate')) {
      throw new Error(error.message)
    }
    return
  }

  const { error } = await supabase
    .from('card_labels')
    .delete()
    .eq('card_id', cardId)
    .eq('label_id', labelId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function getCardMemberIds(cardId: string) {
  const { data, error } = await supabase
    .from('card_members')
    .select('user_id')
    .eq('card_id', cardId)

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []).map((item) => item.user_id as string)
}

export async function setCardMember(cardId: string, userId: string, enabled: boolean) {
  if (enabled) {
    const { error } = await supabase.from('card_members').insert({ card_id: cardId, user_id: userId })
    if (error && !error.message.toLowerCase().includes('duplicate')) {
      throw new Error(error.message)
    }
    return
  }

  const { error } = await supabase
    .from('card_members')
    .delete()
    .eq('card_id', cardId)
    .eq('user_id', userId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function getComments(cardId: string) {
  const { data, error } = await supabase
    .from('card_comments')
    .select('id, card_id, user_id, body, created_at, updated_at')
    .eq('card_id', cardId)
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as CardComment[]
}

export async function createComment(params: { cardId: string; userId: string; body: string }) {
  const { data, error } = await supabase
    .from('card_comments')
    .insert({
      card_id: params.cardId,
      user_id: params.userId,
      body: params.body,
    })
    .select('id, card_id, user_id, body, created_at, updated_at')
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as CardComment
}

export async function updateComment(commentId: string, body: string) {
  const { error } = await supabase.from('card_comments').update({ body }).eq('id', commentId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function deleteComment(commentId: string) {
  const { error } = await supabase.from('card_comments').delete().eq('id', commentId)
  if (error) {
    throw new Error(error.message)
  }
}

export async function getCardLabelsByCardIds(cardIds: string[]) {
  if (!cardIds.length) {
    return [] as Array<{
      card_id: string
      label_id: string
      label: Label
    }>
  }

  const { data, error } = await supabase
    .from('card_labels')
    .select('card_id, label_id, labels(id, workspace_id, name, color)')
    .in('card_id', cardIds)

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? [])
    .map((row) => {
      const labelRaw = Array.isArray(row.labels) ? row.labels[0] : row.labels
      if (!labelRaw) return null

      return {
        card_id: row.card_id as string,
        label_id: row.label_id as string,
        label: labelRaw as Label,
      }
    })
    .filter((row): row is { card_id: string; label_id: string; label: Label } => row !== null)
}

export async function getCommentCountsByCardIds(cardIds: string[]): Promise<Record<string, number>> {
  if (!cardIds.length) return {}

  const { data, error } = await supabase
    .from('card_comments')
    .select('card_id')
    .in('card_id', cardIds)

  if (error) {
    throw new Error(error.message)
  }

  const counts: Record<string, number> = {}
  for (const row of data ?? []) {
    counts[row.card_id] = (counts[row.card_id] ?? 0) + 1
  }
  return counts
}

export async function getCardMembersByCardIds(cardIds: string[]) {
  if (!cardIds.length) {
    return [] as Array<{
      card_id: string
      user_id: string
    }>
  }

  const { data, error } = await supabase
    .from('card_members')
    .select('card_id, user_id')
    .in('card_id', cardIds)

  if (error) {
    throw new Error(error.message)
  }

  return (data ?? []) as Array<{
    card_id: string
    user_id: string
  }>
}
