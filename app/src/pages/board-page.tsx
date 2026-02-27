import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlignLeft, Calendar, MessageSquare } from 'lucide-react'
import { useRef, useState } from 'react'
import { Outlet, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { AddColumnPlaceholder } from '@/components/board/add-column-placeholder'
import { BoardHeader } from '@/components/board/board-header'
import { ColumnMenu } from '@/components/board/column-menu'
import {
  KanbanBoard,
  KanbanBoardCard,
  KanbanBoardCardDescription,
  KanbanBoardColumn,
  KanbanBoardColumnFooter,
  KanbanBoardColumnHeader,
  KanbanBoardColumnList,
  KanbanBoardColumnListItem,
  KanbanBoardColumnTitle,
  KanbanBoardExtraMargin,
  KanbanBoardProvider,
} from '@/components/kanban'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/auth-context'
import { useBoardPresence } from '@/hooks/use-board-presence'
import { useBoardRealtime } from '@/hooks/use-board-realtime'
import { midpointPosition, nextPosition } from '@/lib/board-utils'
import type { KanbanBoardDropDirection } from '@/components/kanban'
import {
  createCard,
  createColumn,
  deleteBoard,
  deleteColumn,
  getBoard,
  getCardLabelsByCardIds,
  getCardMembersByCardIds,
  getCards,
  getColumns,
  getCommentCountsByCardIds,
  moveCard,
  moveColumn,
  rebalanceColumnCardPositions,
  renameBoard,
  renameColumn,
  updateBoardBackgroundColor,
} from '@/lib/workspace-api'

const COLUMN_DRAG_TYPE = 'kanban-column'
const DEFAULT_BG = '#f9fafb'

const columnNameSchema = z
  .string()
  .trim()
  .min(1, 'Column name is required')
  .max(100, 'Column name is too long')
const cardTitleSchema = z
  .string()
  .trim()
  .min(1, 'Card title is required')
  .max(255, 'Card title is too long')

function toInitials(userId: string) {
  return userId.slice(0, 2).toUpperCase()
}

function formatDueDate(due: string) {
  return new Date(due).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function BoardPage() {
  const { boardId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null)
  const [editingColumnName, setEditingColumnName] = useState('')
  const [newCardColumnId, setNewCardColumnId] = useState<string | null>(null)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [error, setError] = useState('')
  const [draggedColumnId, setDraggedColumnId] = useState<string | null>(null)
  const newCardTextareaRef = useRef<HTMLTextAreaElement>(null)

  useBoardRealtime(boardId)
  const viewers = useBoardPresence({
    boardId,
    currentUserId: user?.id,
    currentUserName: user?.email,
  })

  const boardQuery = useQuery({
    queryKey: ['board', boardId],
    queryFn: () => getBoard(boardId!),
    enabled: Boolean(boardId),
  })

  const columnsQuery = useQuery({
    queryKey: ['columns', boardId],
    queryFn: () => getColumns(boardId!),
    enabled: Boolean(boardId),
  })

  const cardsQuery = useQuery({
    queryKey: ['cards', boardId],
    queryFn: () => getCards(boardId!),
    enabled: Boolean(boardId),
  })

  const columns = columnsQuery.data ?? []
  const cards = cardsQuery.data ?? []
  const cardIds = cards.map((card) => card.id)

  const boardCardLabelsQuery = useQuery({
    queryKey: ['board-card-labels', boardId, cardIds.join(',')],
    queryFn: () => getCardLabelsByCardIds(cardIds),
    enabled: cardIds.length > 0,
  })

  const boardCardMembersQuery = useQuery({
    queryKey: ['board-card-members', boardId, cardIds.join(',')],
    queryFn: () => getCardMembersByCardIds(cardIds),
    enabled: cardIds.length > 0,
  })

  const commentCountsQuery = useQuery({
    queryKey: ['comment-counts', boardId, cardIds.join(',')],
    queryFn: () => getCommentCountsByCardIds(cardIds),
    enabled: cardIds.length > 0,
  })

  const cardsByColumn = columns.map((column) => ({
    ...column,
    items: cards
      .filter((card) => card.column_id === column.id)
      .sort((a, b) => a.position - b.position),
  }))

  const labelsByCardId = (boardCardLabelsQuery.data ?? []).reduce(
    (acc, row) => {
      if (!acc[row.card_id]) acc[row.card_id] = []
      acc[row.card_id].push(row.label)
      return acc
    },
    {} as Record<string, Array<{ id: string; name: string; color: string }>>,
  )

  const memberIdsByCardId = (boardCardMembersQuery.data ?? []).reduce(
    (acc, row) => {
      if (!acc[row.card_id]) acc[row.card_id] = []
      acc[row.card_id].push(row.user_id)
      return acc
    },
    {} as Record<string, string[]>,
  )

  const commentCounts = commentCountsQuery.data ?? {}

  const invalidateBoardData = () => {
    queryClient.invalidateQueries({ queryKey: ['columns', boardId] })
    queryClient.invalidateQueries({ queryKey: ['cards', boardId] })
    queryClient.invalidateQueries({ queryKey: ['boards', boardQuery.data?.workspace_id] })
  }

  const createColumnMutation = useMutation({
    mutationFn: async (name: string) => {
      const parsedName = columnNameSchema.parse(name)
      const position = nextPosition(columns.map((column) => column.position))
      return createColumn({ boardId: boardId!, name: parsedName, position })
    },
    onSuccess: () => invalidateBoardData(),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const renameColumnMutation = useMutation({
    mutationFn: (payload: { columnId: string; name: string }) =>
      renameColumn(payload.columnId, columnNameSchema.parse(payload.name)),
    onSuccess: () => {
      setEditingColumnId(null)
      setEditingColumnName('')
      invalidateBoardData()
    },
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const deleteColumnMutation = useMutation({
    mutationFn: (columnId: string) => deleteColumn(columnId),
    onSuccess: () => invalidateBoardData(),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const createCardMutation = useMutation({
    mutationFn: async (payload: { columnId: string; title: string }) => {
      const parsedTitle = cardTitleSchema.parse(payload.title)
      const existing = cards.filter((card) => card.column_id === payload.columnId)
      const position = nextPosition(existing.map((card) => card.position))
      return createCard({
        boardId: boardId!,
        columnId: payload.columnId,
        userId: user!.id,
        title: parsedTitle,
        position,
      })
    },
    onSuccess: () => {
      setNewCardTitle('')
      invalidateBoardData()
      // keep column open, refocus textarea
      setTimeout(() => newCardTextareaRef.current?.focus(), 0)
    },
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const moveCardMutation = useMutation({
    mutationFn: (payload: { cardId: string; columnId: string; position: number }) => moveCard(payload),
    onSuccess: () => invalidateBoardData(),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const moveColumnMutation = useMutation({
    mutationFn: (payload: { columnId: string; position: number }) =>
      moveColumn(payload.columnId, payload.position),
    onSuccess: () => invalidateBoardData(),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const renameBoardMutation = useMutation({
    mutationFn: (name: string) => renameBoard(boardId!, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['board', boardId] }),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const deleteBoardMutation = useMutation({
    mutationFn: () => deleteBoard(boardId!),
    onSuccess: () => navigate('/dashboard'),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  const updateBackgroundMutation = useMutation({
    mutationFn: (color: string | null) => updateBoardBackgroundColor(boardId!, color),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['board', boardId] }),
    onError: (mutationError: Error) => setError(mutationError.message),
  })

  function reorderColumn(columnId: string, targetIndex: number) {
    const sorted = [...columns].sort((a, b) => a.position - b.position)
    const rest = sorted.filter((column) => column.id !== columnId)
    const boundedTargetIndex = Math.max(0, Math.min(targetIndex, rest.length))
    const before = rest[boundedTargetIndex - 1]?.position
    const after = rest[boundedTargetIndex]?.position
    const position = midpointPosition(before, after)
    moveColumnMutation.mutate({ columnId, position })
  }

  function moveColumnByDirection(columnId: string, direction: 'left' | 'right') {
    const sorted = [...columns].sort((a, b) => a.position - b.position)
    const currentIndex = sorted.findIndex((column) => column.id === columnId)
    if (currentIndex < 0) return
    const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1
    if (targetIndex < 0 || targetIndex >= sorted.length) return
    reorderColumn(columnId, targetIndex)
  }

  function getCardsWithoutMovingCard(targetColumnId: string, movingCardId: string) {
    return cards
      .filter((card) => card.column_id === targetColumnId && card.id !== movingCardId)
      .sort((a, b) => a.position - b.position)
  }

  function getDroppedCard(dataTransferData: string) {
    return JSON.parse(dataTransferData) as { id: string }
  }

  function moveCardByKeyboard(cardId: string, direction: 'left' | 'right') {
    const card = cards.find((item) => item.id === cardId)
    if (!card) return
    const sortedColumns = [...columns].sort((a, b) => a.position - b.position)
    const currentIndex = sortedColumns.findIndex((column) => column.id === card.column_id)
    if (currentIndex < 0) return
    const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1
    if (targetIndex < 0 || targetIndex >= sortedColumns.length) return
    const targetColumnId = sortedColumns[targetIndex].id
    const existingCards = getCardsWithoutMovingCard(targetColumnId, card.id)
    const position = nextPosition(existingCards.map((entry) => entry.position))
    moveCardMutation.mutate({ cardId: card.id, columnId: targetColumnId, position })
  }

  function handleDropOverColumn(columnId: string, dataTransferData: string) {
    const droppedCard = getDroppedCard(dataTransferData)
    const existingCards = getCardsWithoutMovingCard(columnId, droppedCard.id)
    const position = nextPosition(existingCards.map((card) => card.position))
    moveCardMutation.mutate({ cardId: droppedCard.id, columnId, position })
  }

  function handleDropOverListItem(
    columnId: string,
    targetCardId: string,
    dataTransferData: string,
    dropDirection: KanbanBoardDropDirection,
  ) {
    const droppedCard = getDroppedCard(dataTransferData)
    const existingCards = getCardsWithoutMovingCard(columnId, droppedCard.id)
    const targetIndex = existingCards.findIndex((card) => card.id === targetCardId)
    const insertIndex = dropDirection === 'top' ? targetIndex : targetIndex + 1
    const before = existingCards[insertIndex - 1]?.position
    const after = existingCards[insertIndex]?.position
    const position = midpointPosition(before, after)

    if (before != null && after != null && Math.abs(after - before) < 0.001) {
      void rebalanceColumnCardPositions(columnId).then(() => invalidateBoardData())
    }

    moveCardMutation.mutate({ cardId: droppedCard.id, columnId, position })
  }

  async function handleSaveColumnName(columnId: string) {
    await renameColumnMutation.mutateAsync({ columnId, name: editingColumnName })
  }

  async function handleCreateCard(columnId: string) {
    if (!newCardTitle.trim()) return
    await createCardMutation.mutateAsync({ columnId, title: newCardTitle })
  }

  const board = boardQuery.data
  const backgroundColor = board?.background_color ?? DEFAULT_BG

  if (!boardId) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <p className="text-sm text-destructive">Missing board id.</p>
      </main>
    )
  }

  if (boardQuery.isLoading || columnsQuery.isLoading || cardsQuery.isLoading) {
    return (
      <main className="flex flex-1 flex-col" style={{ backgroundColor: DEFAULT_BG }}>
        <div className="flex h-14 items-center gap-3 px-4 bg-black/20">
          <div className="h-6 w-32 animate-pulse rounded bg-white/30" />
        </div>
        <div className="flex flex-1 gap-3 overflow-hidden p-3">
          <div className="h-full w-64 animate-pulse rounded-lg bg-white/30" />
          <div className="h-full w-64 animate-pulse rounded-lg bg-white/30" />
          <div className="h-full w-64 animate-pulse rounded-lg bg-white/30" />
        </div>
      </main>
    )
  }

  if (boardQuery.error || columnsQuery.error || cardsQuery.error) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="rounded-xl border bg-card p-6 text-sm">
          <p className="font-semibold text-destructive">Unable to load board.</p>
          <p className="mt-2 text-muted-foreground">
            {(boardQuery.error as Error | undefined)?.message ||
              (columnsQuery.error as Error | undefined)?.message ||
              (cardsQuery.error as Error | undefined)?.message ||
              'Unexpected error.'}
          </p>
          <Button
            className="mt-4"
            onClick={() => {
              boardQuery.refetch()
              columnsQuery.refetch()
              cardsQuery.refetch()
            }}
          >
            Retry
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main
      className="flex flex-1 flex-col overflow-hidden"
      style={{ backgroundColor }}
    >
      {board && (
        <BoardHeader
          board={board}
          viewers={viewers}
          onRenameBoard={(name) => renameBoardMutation.mutate(name)}
          onDeleteBoard={() => deleteBoardMutation.mutate()}
          onChangeBackground={(color) => updateBackgroundMutation.mutate(color)}
        />
      )}

      {error ? (
        <p className="px-4 py-2 text-sm text-destructive bg-destructive/10" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-1 overflow-hidden px-3 pb-3 pt-2">
        <KanbanBoardProvider>
          <KanbanBoard>
            {cardsByColumn.map((column) => (
              <div
                key={column.id}
                className={draggedColumnId === column.id ? 'opacity-60' : undefined}
                draggable
                onDragStart={(event) => {
                  setDraggedColumnId(column.id)
                  event.dataTransfer.effectAllowed = 'move'
                  event.dataTransfer.setData(COLUMN_DRAG_TYPE, column.id)
                }}
                onDragEnd={() => setDraggedColumnId(null)}
                onDragOver={(event) => {
                  if (event.dataTransfer.types.includes(COLUMN_DRAG_TYPE)) {
                    event.preventDefault()
                  }
                }}
                onDrop={(event) => {
                  const droppedColumnId = event.dataTransfer.getData(COLUMN_DRAG_TYPE)
                  if (!droppedColumnId || droppedColumnId === column.id) {
                    setDraggedColumnId(null)
                    return
                  }
                  const targetIndex = columns.findIndex((entry) => entry.id === column.id)
                  if (targetIndex >= 0) {
                    reorderColumn(droppedColumnId, targetIndex)
                  }
                  setDraggedColumnId(null)
                }}
              >
                <KanbanBoardColumn
                  columnId={column.id}
                  onDropOverColumn={(data) => handleDropOverColumn(column.id, data)}
                >
                  <KanbanBoardColumnHeader className="bg-white/80 rounded-t-lg">
                    <div className="flex flex-1 items-center gap-2 min-w-0">
                      {editingColumnId === column.id ? (
                        <Input
                          autoFocus
                          value={editingColumnName}
                          onChange={(event) => setEditingColumnName(event.target.value)}
                          onBlur={() => void handleSaveColumnName(column.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') void handleSaveColumnName(column.id)
                            if (event.key === 'Escape') {
                              setEditingColumnId(null)
                              setEditingColumnName('')
                            }
                          }}
                          className="h-7 text-sm font-medium"
                        />
                      ) : (
                        <button
                          className="min-w-0 flex-1 text-left"
                          onClick={() => {
                            setEditingColumnId(column.id)
                            setEditingColumnName(column.name)
                          }}
                        >
                          <KanbanBoardColumnTitle columnId={column.id}>{column.name}</KanbanBoardColumnTitle>
                        </button>
                      )}
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {column.items.length}
                      </span>
                    </div>

                    <ColumnMenu
                      onRename={() => {
                        setEditingColumnId(column.id)
                        setEditingColumnName(column.name)
                      }}
                      onMoveLeft={() => moveColumnByDirection(column.id, 'left')}
                      onMoveRight={() => moveColumnByDirection(column.id, 'right')}
                      onDelete={() => void deleteColumnMutation.mutateAsync(column.id)}
                    />
                  </KanbanBoardColumnHeader>

                  <KanbanBoardColumnList>
                    {column.items.map((card) => {
                      const labels = labelsByCardId[card.id] ?? []
                      const memberIds = memberIdsByCardId[card.id] ?? []
                      const commentCount = commentCounts[card.id] ?? 0
                      const isOverdue = card.due_date ? new Date(card.due_date) < new Date() : false

                      return (
                        <KanbanBoardColumnListItem
                          key={card.id}
                          cardId={card.id}
                          onDropOverListItem={(dataTransferData, dropDirection) => {
                            handleDropOverListItem(column.id, card.id, dataTransferData, dropDirection)
                          }}
                        >
                          <KanbanBoardCard
                            data={{ id: card.id }}
                            onKeyDown={(event) => {
                              if (event.key === 'ArrowRight') {
                                event.preventDefault()
                                moveCardByKeyboard(card.id, 'right')
                              }
                              if (event.key === 'ArrowLeft') {
                                event.preventDefault()
                                moveCardByKeyboard(card.id, 'left')
                              }
                            }}
                          >
                            <button
                              className="w-full text-left px-3 py-2"
                              onClick={(event) => {
                                event.preventDefault()
                                event.stopPropagation()
                                navigate(`/boards/${boardId}/cards/${card.id}`)
                              }}
                            >
                              {/* Label bars */}
                              {labels.length > 0 && (
                                <div className="mb-2 flex flex-wrap gap-1">
                                  {labels.slice(0, 5).map((label) => (
                                    <span
                                      key={label.id}
                                      className="h-2 w-10 rounded-sm"
                                      style={{ backgroundColor: label.color }}
                                      title={label.name}
                                    />
                                  ))}
                                </div>
                              )}

                              {/* Card title */}
                              <KanbanBoardCardDescription>{card.title}</KanbanBoardCardDescription>

                              {/* Badge row */}
                              {(card.description || commentCount > 0 || card.due_date) && (
                                <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                                  {card.description && (
                                    <AlignLeft className="size-3" />
                                  )}
                                  {commentCount > 0 && (
                                    <span className="flex items-center gap-0.5 text-xs">
                                      <MessageSquare className="size-3" />
                                      {commentCount}
                                    </span>
                                  )}
                                  {card.due_date && (
                                    <span
                                      className={`flex items-center gap-0.5 text-xs rounded px-1 ${
                                        isOverdue
                                          ? 'bg-destructive/10 text-destructive'
                                          : ''
                                      }`}
                                    >
                                      <Calendar className="size-3" />
                                      {formatDueDate(card.due_date)}
                                    </span>
                                  )}
                                </div>
                              )}

                              {/* Assignee avatars */}
                              {memberIds.length > 0 && (
                                <div className="mt-2 flex justify-end">
                                  <div className="flex items-center">
                                    {memberIds.slice(0, 3).map((memberId, index) => (
                                      <Avatar
                                        key={`${card.id}-${memberId}`}
                                        className="size-5 border border-background"
                                        style={{ marginLeft: index === 0 ? 0 : -4 }}
                                      >
                                        <AvatarFallback className="text-[9px] bg-neutral-200 text-neutral-700">
                                          {toInitials(memberId)}
                                        </AvatarFallback>
                                      </Avatar>
                                    ))}
                                    {memberIds.length > 3 && (
                                      <span className="ml-1 text-[10px] text-muted-foreground">
                                        +{memberIds.length - 3}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </button>
                          </KanbanBoardCard>
                        </KanbanBoardColumnListItem>
                      )
                    })}
                  </KanbanBoardColumnList>

                  <KanbanBoardColumnFooter className="bg-white/80 rounded-b-lg">
                    {newCardColumnId === column.id ? (
                      <div className="w-full space-y-2 p-1">
                        <Textarea
                          ref={newCardTextareaRef}
                          autoFocus
                          value={newCardTitle}
                          onChange={(event) => setNewCardTitle(event.target.value)}
                          placeholder="Card title..."
                          className="resize-none text-sm"
                          rows={2}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.shiftKey) {
                              event.preventDefault()
                              void handleCreateCard(column.id)
                            }
                            if (event.key === 'Escape') {
                              setNewCardColumnId(null)
                              setNewCardTitle('')
                            }
                          }}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => void handleCreateCard(column.id)}
                            disabled={createCardMutation.isPending || !newCardTitle.trim()}
                          >
                            Add card
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setNewCardColumnId(null)
                              setNewCardTitle('')
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="flex w-full items-center gap-1 rounded px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                        onClick={() => setNewCardColumnId(column.id)}
                      >
                        + Add a card
                      </button>
                    )}
                  </KanbanBoardColumnFooter>
                </KanbanBoardColumn>
              </div>
            ))}

            <AddColumnPlaceholder
              onAdd={(name) => void createColumnMutation.mutateAsync(name)}
              isPending={createColumnMutation.isPending}
            />

            <KanbanBoardExtraMargin />
          </KanbanBoard>
        </KanbanBoardProvider>
      </div>

      {/* Card detail modal via nested route */}
      <Outlet />
    </main>
  )
}
