'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/ui/logo'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginForm = z.infer<typeof loginSchema>

export default function AdminLoginPage() {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (signInError) throw signInError

      if (!authData.user) {
        throw new Error('Authentication failed')
      }

      // Check if user has admin role
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .single()

      if (profileError) throw profileError

      // @ts-ignore - Supabase typing issue
      if (!profile || profile.role !== 'admin') {
        // Sign out if not admin
        await supabase.auth.signOut()
        setError('Access denied. Admin privileges required.')
        setIsLoading(false)
        return
      }

      // Redirect to admin dashboard
      router.push('/admin')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-solen-off-white px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <Logo size="lg" variant="dark" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-solen-black">
            Admin Portal
          </h1>
          <p className="mt-2 font-ui text-sm text-solen-grey">
            Sign in to access the admin dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block font-ui text-sm font-medium text-solen-black mb-1"
              >
                Email
              </label>
              <input
                {...register('email')}
                id="email"
                type="email"
                autoComplete="email"
                className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey/50 focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
                placeholder="admin@example.com"
              />
              {errors.email && (
                <p className="mt-1 font-ui text-xs text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block font-ui text-sm font-medium text-solen-black mb-1"
              >
                Password
              </label>
              <input
                {...register('password')}
                id="password"
                type="password"
                autoComplete="current-password"
                className="w-full rounded border border-solen-grey/30 bg-white px-4 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey/50 focus:border-solen-black focus:outline-none focus:ring-1 focus:ring-solen-black"
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 font-ui text-xs text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded bg-red-50 border border-red-200 px-4 py-3">
              <p className="font-ui text-sm text-red-800">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </div>
    </div>
  )
}
