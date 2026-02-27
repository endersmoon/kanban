import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { BoardCard } from '@/components/dashboard/board-card'
import { CreateBoardDialog } from '@/components/dashboard/create-board-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/contexts/auth-context'
import {
  createBoard,
  createLabel,
  deleteBoard,
  deleteLabel,
  generateInviteToken,
  getBoards,
  getCurrentWorkspace,
  getLabels,
  getWorkspaceMembers,
  renameLabel,
} from '@/lib/workspace-api'

export function DashboardPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [error, setError] = useState('')
  const [newLabelName, setNewLabelName] = useState('')
  const [newLabelColor, setNewLabelColor] = useState('#3b82f6')
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null)
  const [editingLabelName, setEditingLabelName] = useState('')
  const [deleteBoardConfirmId, setDeleteBoardConfirmId] = useState<string | null>(null)

  const workspaceQuery = useQuery({
    queryKey: ['workspace', user?.id],
    queryFn: () => getCurrentWorkspace(user!.id),
    enabled: Boolean(user?.id),
  })

  const workspaceId = workspaceQuery.data?.workspace.id

  const membersQuery = useQuery({
    queryKey: ['workspace-members', workspaceId],
    queryFn: () => getWorkspaceMembers(workspaceId!),
    enabled: Boolean(workspaceId),
  })

  const boardsQuery = useQuery({
    queryKey: ['boards', workspaceId],
    queryFn: () => getBoards(workspaceId!),
    enabled: Boolean(workspaceId),
  })

  const labelsQuery = useQuery({
    queryKey: ['labels', workspaceId],
    queryFn: () => getLabels(workspaceId!),
    enabled: Boolean(workspaceId),
  })

  useEffect(() => {
    if (!workspaceQuery.isLoading && workspaceQuery.data === null) {
      navigate('/onboarding', { replace: true })
    }
  }, [workspaceQuery.data, workspaceQuery.isLoading, navigate])

  const createBoardMutation = useMutation({
    mutationFn: (params: { name: string; backgroundColor: string | null }) =>
      createBoard({
        workspaceId: workspaceId!,
        userId: user!.id,
        name: params.name,
        backgroundColor: params.backgroundColor,
      }),
    onSuccess: (board) => {
      queryClient.invalidateQueries({ queryKey: ['boards', workspaceId] })
      navigate(`/boards/${board.id}`)
    },
    onError: (mutationError: Error) => {
      setError(mutationError.message)
    },
  })

  const deleteBoardMutation = useMutation({
    mutationFn: (boardId: string) => deleteBoard(boardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boards', workspaceId] })
    },
  })

  const generateInviteMutation = useMutation({
    mutationFn: () => generateInviteToken(workspaceId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace', user?.id] })
    },
  })

  const createLabelMutation = useMutation({
    mutationFn: (payload: { name: string; color: string }) =>
      createLabel({
        workspaceId: workspaceId!,
        name: payload.name,
        color: payload.color,
      }),
    onSuccess: () => {
      setNewLabelName('')
      queryClient.invalidateQueries({ queryKey: ['labels', workspaceId] })
    },
  })

  const renameLabelMutation = useMutation({
    mutationFn: (payload: { labelId: string; name: string }) =>
      renameLabel(payload.labelId, payload.name),
    onSuccess: () => {
      setEditingLabelId(null)
      setEditingLabelName('')
      queryClient.invalidateQueries({ queryKey: ['labels', workspaceId] })
    },
  })

  const deleteLabelMutation = useMutation({
    mutationFn: (labelId: string) => deleteLabel(labelId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labels', workspaceId] })
    },
  })

  const inviteLink = useMemo(() => {
    if (!workspaceQuery.data?.workspace.invite_token) return null
    return `${window.location.origin}/invite/${workspaceQuery.data.workspace.invite_token}`
  }, [workspaceQuery.data?.workspace.invite_token])

  return (
    <>
      <ConfirmDialog
        open={Boolean(deleteBoardConfirmId)}
        onOpenChange={(open) => { if (!open) setDeleteBoardConfirmId(null) }}
        title="Delete board"
        description="Delete this board and all its cards/columns? This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (deleteBoardConfirmId) {
            void deleteBoardMutation.mutateAsync(deleteBoardConfirmId).then(() => setDeleteBoardConfirmId(null))
          }
        }}
      />

      <main className="flex-1 p-8">
        <div className="mx-auto max-w-5xl space-y-8">
          <header>
            <h1 className="text-2xl font-semibold tracking-tight">Your boards</h1>
          </header>

          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}

          {/* Board grid */}
          <section>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
              {(boardsQuery.data ?? []).map((board) => (
                <BoardCard key={board.id} board={board} />
              ))}
              <CreateBoardDialog
                onCreateBoard={(name, backgroundColor) => {
                  createBoardMutation.mutate({ name, backgroundColor })
                }}
                isPending={createBoardMutation.isPending}
              />
            </div>
          </section>

          {/* Workspace settings */}
          <details className="group">
            <summary className="cursor-pointer list-none">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                <span className="transition-transform group-open:rotate-90">▶</span>
                Workspace settings
              </div>
            </summary>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Members & Invite</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-muted-foreground">
                    Workspace: {workspaceQuery.data?.workspace.name ?? '…'}
                  </p>

                  <div className="space-y-1">
                    <p className="font-medium">Members</p>
                    {membersQuery.data?.length ? (
                      <ul className="space-y-0.5 text-muted-foreground">
                        {membersQuery.data.map((member) => (
                          <li key={member.user_id}>
                            {member.user_id} ({member.role})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-muted-foreground">No members yet.</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => generateInviteMutation.mutate()}
                      disabled={!workspaceId || generateInviteMutation.isPending}
                    >
                      {generateInviteMutation.isPending ? 'Generating…' : 'Generate invite link'}
                    </Button>
                    {inviteLink ? (
                      <p className="break-all text-xs text-muted-foreground">{inviteLink}</p>
                    ) : (
                      <p className="text-xs text-muted-foreground">No invite link generated yet.</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Labels</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      value={newLabelName}
                      onChange={(event) => setNewLabelName(event.target.value)}
                      placeholder="Urgent"
                      maxLength={100}
                      className="h-8 text-sm"
                    />
                    <input
                      type="color"
                      className="size-8 cursor-pointer rounded border"
                      value={newLabelColor}
                      onChange={(event) => setNewLabelColor(event.target.value)}
                    />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const trimmed = newLabelName.trim()
                        if (!trimmed) return
                        createLabelMutation.mutate({ name: trimmed, color: newLabelColor })
                      }}
                      disabled={createLabelMutation.isPending || !workspaceId}
                    >
                      Add
                    </Button>
                  </div>

                  {!labelsQuery.data?.length ? (
                    <p className="text-xs text-muted-foreground">No labels yet.</p>
                  ) : (
                    <ul className="space-y-1 text-sm">
                      {labelsQuery.data.map((label) => (
                        <li key={label.id} className="flex items-center gap-2 rounded border p-2">
                          <span className="size-3 rounded-sm shrink-0" style={{ backgroundColor: label.color }} />
                          {editingLabelId === label.id ? (
                            <Input
                              value={editingLabelName}
                              onChange={(event) => setEditingLabelName(event.target.value)}
                              onBlur={() => {
                                renameLabelMutation.mutate({ labelId: label.id, name: editingLabelName })
                              }}
                              className="h-6 text-xs"
                            />
                          ) : (
                            <button
                              className="flex-1 text-left underline"
                              onClick={() => {
                                setEditingLabelId(label.id)
                                setEditingLabelName(label.name)
                              }}
                            >
                              {label.name}
                            </button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => deleteLabelMutation.mutate(label.id)}
                          >
                            Delete
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>
          </details>
        </div>
      </main>
    </>
  )
}
