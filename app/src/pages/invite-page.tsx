import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@/contexts/auth-context'
import { acceptInvite } from '@/lib/workspace-api'

export function InvitePage() {
  const navigate = useNavigate()
  const { token } = useParams()
  const { user } = useAuth()

  const hasTriggered = useRef(false)

  const acceptMutation = useMutation({
    mutationFn: (inviteToken: string) => acceptInvite(inviteToken),
    onSuccess: () => {
      navigate('/dashboard', { replace: true })
    },
  })

  useEffect(() => {
    if (!user) {
      return
    }
    if (!token) {
      return
    }
    if (hasTriggered.current) {
      return
    }

    hasTriggered.current = true
    acceptMutation.mutate(token)
  }, [token, user])

  if (!token) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <p className="text-sm text-destructive">Invalid invite link.</p>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      {acceptMutation.isError ? (
        <p className="text-sm text-destructive">{acceptMutation.error.message}</p>
      ) : (
        <p className="text-sm text-muted-foreground">Joining workspace...</p>
      )}
    </main>
  )
}
