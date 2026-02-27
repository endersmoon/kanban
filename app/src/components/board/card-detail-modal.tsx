import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlignLeft, Calendar, MessageSquare, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/auth-context'
import type { Card } from '@/lib/app-types'
import {
  createComment,
  createLabel,
  deleteCard,
  deleteComment,
  deleteLabel,
  getCardLabelIds,
  getCardMemberIds,
  getCards,
  getComments,
  getLabels,
  getBoard,
  getWorkspaceMembers,
  renameLabel,
  setCardLabel,
  setCardMember,
  updateCard,
  updateComment,
} from '@/lib/workspace-api'

function toInitials(userId: string) {
  return userId.slice(0, 2).toUpperCase()
}

function formatRelativeTime(value: string) {
  const now = Date.now()
  const then = new Date(value).getTime()
  const seconds = Math.round((now - then) / 1000)
  if (Math.abs(seconds) < 60) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (Math.abs(minutes) < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export function CardDetailModal() {
  const { boardId, cardId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const [cardTitleDraft, setCardTitleDraft] = useState('')
  const [cardDescriptionDraft, setCardDescriptionDraft] = useState('')
  const [cardDueDateDraft, setCardDueDateDraft] = useState('')
  const [newCommentBody, setNewCommentBody] = useState('')
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null)
  const [editingCommentBody, setEditingCommentBody] = useState('')
  const [newLabelName, setNewLabelName] = useState('')
  const [newLabelColor, setNewLabelColor] = useState('#3b82f6')
  const [editingLabelId, setEditingLabelId] = useState<string | null>(null)
  const [editingLabelName, setEditingLabelName] = useState('')
  const [deleteCardOpen, setDeleteCardOpen] = useState(false)
  const [deleteCommentId, setDeleteCommentId] = useState<string | null>(null)

  function closeModal() {
    navigate(`/boards/${boardId}`)
  }

  const boardQuery = useQuery({
    queryKey: ['board', boardId],
    queryFn: () => getBoard(boardId!),
    enabled: Boolean(boardId),
  })

  const cardsQuery = useQuery({
    queryKey: ['cards', boardId],
    queryFn: () => getCards(boardId!),
    enabled: Boolean(boardId),
  })

  const card = (cardsQuery.data ?? []).find((c) => c.id === cardId) ?? null

  const commentsQuery = useQuery({
    queryKey: ['comments', cardId],
    queryFn: () => getComments(cardId!),
    enabled: Boolean(cardId),
  })

  const cardLabelIdsQuery = useQuery({
    queryKey: ['card-label-ids', cardId],
    queryFn: () => getCardLabelIds(cardId!),
    enabled: Boolean(cardId),
  })

  const cardMemberIdsQuery = useQuery({
    queryKey: ['card-member-ids', cardId],
    queryFn: () => getCardMemberIds(cardId!),
    enabled: Boolean(cardId),
  })

  const labelsQuery = useQuery({
    queryKey: ['labels', boardQuery.data?.workspace_id],
    queryFn: () => getLabels(boardQuery.data!.workspace_id),
    enabled: Boolean(boardQuery.data?.workspace_id),
  })

  const workspaceMembersQuery = useQuery({
    queryKey: ['workspace-members', boardQuery.data?.workspace_id],
    queryFn: () => getWorkspaceMembers(boardQuery.data!.workspace_id),
    enabled: Boolean(boardQuery.data?.workspace_id),
  })

  useEffect(() => {
    if (!card) {
      setCardTitleDraft('')
      setCardDescriptionDraft('')
      setCardDueDateDraft('')
      return
    }
    setCardTitleDraft(card.title)
    setCardDescriptionDraft(card.description)
    setCardDueDateDraft(
      card.due_date ? new Date(card.due_date).toISOString().slice(0, 16) : '',
    )
  }, [card])

  const invalidateBoard = () => {
    queryClient.invalidateQueries({ queryKey: ['cards', boardId] })
    queryClient.invalidateQueries({ queryKey: ['boards', boardQuery.data?.workspace_id] })
  }

  const updateCardMutation = useMutation({
    mutationFn: (payload: {
      cardId: string
      values: Partial<Pick<Card, 'title' | 'description' | 'due_date'>>
    }) => updateCard(payload.cardId, payload.values),
    onSuccess: () => invalidateBoard(),
  })

  const deleteCardMutation = useMutation({
    mutationFn: (id: string) => deleteCard(id),
    onSuccess: () => {
      invalidateBoard()
      closeModal()
    },
  })

  const createLabelMutation = useMutation({
    mutationFn: (payload: { name: string; color: string }) =>
      createLabel({ workspaceId: boardQuery.data!.workspace_id, name: payload.name, color: payload.color }),
    onSuccess: () => {
      setNewLabelName('')
      queryClient.invalidateQueries({ queryKey: ['labels', boardQuery.data?.workspace_id] })
    },
  })

  const renameLabelMutation = useMutation({
    mutationFn: (payload: { labelId: string; name: string }) => renameLabel(payload.labelId, payload.name),
    onSuccess: () => {
      setEditingLabelId(null)
      setEditingLabelName('')
      queryClient.invalidateQueries({ queryKey: ['labels', boardQuery.data?.workspace_id] })
    },
  })

  const deleteLabelMutation = useMutation({
    mutationFn: (labelId: string) => deleteLabel(labelId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labels', boardQuery.data?.workspace_id] })
      queryClient.invalidateQueries({ queryKey: ['card-label-ids', cardId] })
    },
  })

  const setCardLabelMutation = useMutation({
    mutationFn: (payload: { labelId: string; enabled: boolean }) =>
      setCardLabel(cardId!, payload.labelId, payload.enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['card-label-ids', cardId] })
      invalidateBoard()
    },
  })

  const setCardMemberMutation = useMutation({
    mutationFn: (payload: { userId: string; enabled: boolean }) =>
      setCardMember(cardId!, payload.userId, payload.enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['card-member-ids', cardId] })
    },
  })

  const createCommentMutation = useMutation({
    mutationFn: (body: string) =>
      createComment({ cardId: cardId!, userId: user!.id, body }),
    onSuccess: () => {
      setNewCommentBody('')
      queryClient.invalidateQueries({ queryKey: ['comments', cardId] })
      queryClient.invalidateQueries({ queryKey: ['comment-counts', boardId] })
    },
  })

  const updateCommentMutation = useMutation({
    mutationFn: (payload: { commentId: string; body: string }) =>
      updateComment(payload.commentId, payload.body),
    onSuccess: () => {
      setEditingCommentId(null)
      setEditingCommentBody('')
      queryClient.invalidateQueries({ queryKey: ['comments', cardId] })
    },
  })

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', cardId] })
      queryClient.invalidateQueries({ queryKey: ['comment-counts', boardId] })
      setDeleteCommentId(null)
    },
  })

  return (
    <>
      <Dialog  open onOpenChange={(open) => { if (!open) closeModal() }}>
        <DialogContent className="w-[80vw] max-w-[80vw] sm:max-w-[80vw] h-[90vh] overflow-y-auto p-0">
          <DialogTitle className="sr-only">{card?.title ?? 'Card detail'}</DialogTitle>

          {/* Header */}
          <div className="sticky top-0 flex items-start justify-between gap-4 border-b bg-background p-6 pb-4">
            <div className="flex-1">
              <Input
                value={cardTitleDraft}
                onChange={(e) => setCardTitleDraft(e.target.value)}
                onBlur={() => {
                  if (card && cardTitleDraft.trim() && cardTitleDraft !== card.title) {
                    updateCardMutation.mutate({ cardId: card.id, values: { title: cardTitleDraft } })
                  }
                }}
                className="border-0 p-0 text-xl font-semibold focus-visible:ring-0 shadow-none h-auto"
              />
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="size-8 p-0 shrink-0"
              onClick={closeModal}
            >
              <X className="size-4" />
              <span className="sr-only">Close</span>
            </Button>
          </div>

          <div className="grid grid-cols-6  gap-6 p-6">
            {/* Main column */}
            <div className="space-y-6 col-span-4">
              {/* Description */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <AlignLeft className="size-4 text-muted-foreground" />
                  <p className="text-sm font-medium">Description</p>
                </div>
                <Textarea
                  value={cardDescriptionDraft}
                  onChange={(e) => setCardDescriptionDraft(e.target.value)}
                  onBlur={() => {
                    if (card && cardDescriptionDraft !== card.description) {
                      updateCardMutation.mutate({ cardId: card.id, values: { description: cardDescriptionDraft } })
                    }
                  }}
                  placeholder="Add a more detailed description..."
                  className="min-h-24 resize-none"
                />
              </div>

              {/* Comments */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="size-4 text-muted-foreground" />
                  <p className="text-sm font-medium">Comments</p>
                </div>

                <div className="flex gap-3">
                  <Avatar className="size-8 shrink-0">
                    <AvatarFallback className="text-xs bg-slate-800 text-white">
                      {user ? toInitials(user.id) : '??'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-2">
                    <Textarea
                      placeholder="Write a comment..."
                      value={newCommentBody}
                      onChange={(e) => setNewCommentBody(e.target.value)}
                      className="resize-none min-h-[60px]"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        const trimmed = newCommentBody.trim()
                        if (trimmed) createCommentMutation.mutate(trimmed)
                      }}
                      disabled={createCommentMutation.isPending || !newCommentBody.trim()}
                    >
                      Post
                    </Button>
                  </div>
                </div>

                <ul className="space-y-3">
                  {(commentsQuery.data ?? []).map((comment) => {
                    const isOwner = comment.user_id === user?.id
                    const edited = comment.updated_at !== comment.created_at
                    return (
                      <li key={comment.id} className="flex gap-3">
                        <Avatar className="size-8 shrink-0">
                          <AvatarFallback className="text-xs bg-slate-800 text-white">
                            {toInitials(comment.user_id)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                            <span className="font-medium text-foreground">{comment.user_id.slice(0, 8)}…</span>
                            <span>{formatRelativeTime(comment.created_at)}{edited ? ' (edited)' : ''}</span>
                          </div>
                          {editingCommentId === comment.id ? (
                            <div className="space-y-2">
                              <Textarea
                                value={editingCommentBody}
                                onChange={(e) => setEditingCommentBody(e.target.value)}
                                className="resize-none"
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    updateCommentMutation.mutate({ commentId: comment.id, body: editingCommentBody })
                                  }}
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setEditingCommentId(null)
                                    setEditingCommentBody('')
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p className="text-sm">{comment.body}</p>
                              {isOwner && (
                                <div className="mt-1 flex gap-2">
                                  <button
                                    className="text-xs text-muted-foreground underline hover:text-foreground"
                                    onClick={() => {
                                      setEditingCommentId(comment.id)
                                      setEditingCommentBody(comment.body)
                                    }}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="text-xs text-destructive underline hover:text-destructive/80"
                                    onClick={() => setDeleteCommentId(comment.id)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4 col-span-2">
              {/* Due date */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-muted-foreground" />
                  <p className="text-xs font-medium uppercase text-muted-foreground">Due date</p>
                </div>
                <Input
                  type="datetime-local"
                  value={cardDueDateDraft}
                  onChange={(e) => setCardDueDateDraft(e.target.value)}
                  onBlur={() => {
                    if (card) {
                      updateCardMutation.mutate({
                        cardId: card.id,
                        values: { due_date: cardDueDateDraft ? new Date(cardDueDateDraft).toISOString() : null },
                      })
                    }
                  }}
                  className="text-xs h-8"
                />
              </div>

              {/* Labels */}
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase text-muted-foreground">Labels</p>
                <div className="space-y-1">
                  {(labelsQuery.data ?? []).map((label) => {
                    const selected = (cardLabelIdsQuery.data ?? []).includes(label.id)
                    return (
                      <div key={label.id} className="flex items-center gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => {
                            setCardLabelMutation.mutate({ labelId: label.id, enabled: e.target.checked })
                          }}
                        />
                        <span className="size-3 rounded-sm shrink-0" style={{ backgroundColor: label.color }} />
                        {editingLabelId === label.id ? (
                          <Input
                            value={editingLabelName}
                            onChange={(e) => setEditingLabelName(e.target.value)}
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
                        <button
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => deleteLabelMutation.mutate(label.id)}
                        >
                          ×
                        </button>
                      </div>
                    )
                  })}
                </div>
                <div className="flex gap-1">
                  <Input
                    placeholder="New label"
                    value={newLabelName}
                    onChange={(e) => setNewLabelName(e.target.value)}
                    className="h-7 text-xs"
                  />
                  <input
                    type="color"
                    className="size-7 cursor-pointer rounded border"
                    value={newLabelColor}
                    onChange={(e) => setNewLabelColor(e.target.value)}
                  />
                  <Button
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => {
                      const trimmed = newLabelName.trim()
                      if (!trimmed) return
                      createLabelMutation.mutate({ name: trimmed, color: newLabelColor })
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>

              {/* Assignees */}
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase text-muted-foreground">Assignees</p>
                <div className="space-y-1">
                  {(workspaceMembersQuery.data ?? []).map((member) => {
                    const selected = (cardMemberIdsQuery.data ?? []).includes(member.user_id)
                    return (
                      <label key={member.user_id} className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => {
                            setCardMemberMutation.mutate({ userId: member.user_id, enabled: e.target.checked })
                          }}
                        />
                        <Avatar className="size-5">
                          <AvatarFallback className="text-[9px] bg-slate-700 text-white">
                            {toInitials(member.user_id)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate">{member.email}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* Delete card */}
              <Button
                variant="destructive"
                size="sm"
                className="w-full"
                onClick={() => setDeleteCardOpen(true)}
              >
                Delete card
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteCardOpen}
        onOpenChange={setDeleteCardOpen}
        title="Delete card"
        description="Delete this card and all its data? This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (card) deleteCardMutation.mutate(card.id)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteCommentId)}
        onOpenChange={(open) => { if (!open) setDeleteCommentId(null) }}
        title="Delete comment"
        description="Delete this comment? This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => {
          if (deleteCommentId) deleteCommentMutation.mutate(deleteCommentId)
        }}
      />
    </>
  )
}
