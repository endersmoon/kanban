export type WorkspaceRole = 'owner' | 'member'

export type Workspace = {
  id: string
  name: string
  invite_token: string | null
}

export type WorkspaceMember = {
  user_id: string
  role: WorkspaceRole
  email: string
}

export type Board = {
  id: string
  name: string
  workspace_id: string
  created_by: string
  created_at: string
  background_color: string | null
}

export type Column = {
  id: string
  board_id: string
  name: string
  position: number
  created_at: string
}

export type Card = {
  id: string
  column_id: string
  board_id: string
  title: string
  description: string
  due_date: string | null
  position: number
  created_at: string
  created_by: string
}

export type Label = {
  id: string
  workspace_id: string
  name: string
  color: string
}

export type CardComment = {
  id: string
  card_id: string
  user_id: string
  body: string
  created_at: string
  updated_at: string
}
