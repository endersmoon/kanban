import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/auth-context'
import { createWorkspaceWithOwner, getCurrentWorkspace } from '@/lib/workspace-api'

const workspaceSchema = z.object({
  name: z.string().trim().min(1, 'Workspace name is required').max(100, 'Workspace name is too long'),
})

export function OnboardingPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const workspaceQuery = useQuery({
    queryKey: ['workspace', user?.id],
    queryFn: () => getCurrentWorkspace(user!.id),
    enabled: Boolean(user?.id),
  })

  const createWorkspaceMutation = useMutation({
    mutationFn: (workspaceName: string) => createWorkspaceWithOwner(workspaceName),
    onSuccess: () => {
      navigate('/dashboard', { replace: true })
    },
    onError: (mutationError: Error) => {
      setError(mutationError.message)
    },
  })

  useEffect(() => {
    if (workspaceQuery.data?.workspace) {
      navigate('/dashboard', { replace: true })
    }
  }, [workspaceQuery.data?.workspace, navigate])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const parsed = workspaceSchema.safeParse({ name })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid workspace name')
      return
    }

    await createWorkspaceMutation.mutateAsync(parsed.data.name)
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center p-6">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Create your workspace</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="workspace-name">Workspace name</Label>
              <Input
                id="workspace-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Acme Product"
                maxLength={100}
              />
            </div>

            {error ? (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              disabled={workspaceQuery.isLoading || createWorkspaceMutation.isPending}
            >
              {createWorkspaceMutation.isPending ? 'Creating workspace...' : 'Create workspace'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
