import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase/client'

export function useBoardRealtime(boardId: string | undefined) {
  const queryClient = useQueryClient()
  const hasSubscribedRef = useRef(false)

  useEffect(() => {
    if (!boardId) {
      return
    }

    const invalidate = () => {
      queryClient.invalidateQueries({ queryKey: ['columns', boardId] })
      queryClient.invalidateQueries({ queryKey: ['cards', boardId] })
      queryClient.invalidateQueries({ queryKey: ['board-card-labels', boardId] })
      queryClient.invalidateQueries({ queryKey: ['board-card-members', boardId] })
    }

    const channel = supabase
      .channel(`board-realtime:${boardId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'columns',
          filter: `board_id=eq.${boardId}`,
        },
        invalidate,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cards',
          filter: `board_id=eq.${boardId}`,
        },
        invalidate,
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED' && hasSubscribedRef.current) {
          invalidate()
        }

        if (status === 'SUBSCRIBED') {
          hasSubscribedRef.current = true
        }
      })

    return () => {
      supabase.removeChannel(channel)
      hasSubscribedRef.current = false
    }
  }, [boardId, queryClient])
}
