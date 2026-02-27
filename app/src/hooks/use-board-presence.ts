import { useEffect, useMemo, useState } from 'react'
import type { RealtimePresenceState } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'

type PresenceUser = {
  id: string
  name: string
  avatar?: string | null
}

function flattenPresence(state: RealtimePresenceState<PresenceUser>) {
  return Object.values(state)
    .flat()
    .map((item) => item as PresenceUser)
}

export function useBoardPresence(params: {
  boardId: string | undefined
  currentUserId: string | undefined
  currentUserName: string | undefined
}) {
  const [viewers, setViewers] = useState<PresenceUser[]>([])

  useEffect(() => {
    if (!params.boardId || !params.currentUserId) {
      return
    }

    const channel = supabase.channel(`board-presence:${params.boardId}`, {
      config: { presence: { key: params.currentUserId } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        setViewers(flattenPresence(channel.presenceState() as RealtimePresenceState<PresenceUser>))
      })
      .on('presence', { event: 'join' }, () => {
        setViewers(flattenPresence(channel.presenceState() as RealtimePresenceState<PresenceUser>))
      })
      .on('presence', { event: 'leave' }, () => {
        setViewers(flattenPresence(channel.presenceState() as RealtimePresenceState<PresenceUser>))
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            id: params.currentUserId!,
            name: params.currentUserName ?? params.currentUserId!,
          })
        }
      })

    return () => {
      void channel.untrack()
      supabase.removeChannel(channel)
    }
  }, [params.boardId, params.currentUserId, params.currentUserName])

  const filteredViewers = useMemo(
    () => viewers.filter((viewer) => viewer.id !== params.currentUserId),
    [viewers, params.currentUserId],
  )

  return filteredViewers
}
