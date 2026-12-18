'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { AuthForm } from '@/components/store/auth-form'
import { Button } from '@/components/ui/button'

const schema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof schema>

export default function ResetPasswordPage() {
  const router = useRouter()
  const [ready, setReady] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  React.useEffect(() => {
    const supabase = createClient()
    // Listen for the PASSWORD_RECOVERY event from the email link
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true)
      }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function onSubmit(data: FormData) {
    setServerError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: data.password })

    if (error) {
      setServerError(error.message)
      return
    }

    router.push('/account')
  }

  if (!ready) {
    return (
      <AuthForm title="Reset Password">
        <p className="text-center font-ui text-sm text-solen-grey">
          Waiting for your reset link to be verified…
        </p>
      </AuthForm>
    )
  }

  return (
    <AuthForm title="Set New Password">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="password" className="font-ui text-sm text-solen-charcoal">
            New Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register('password')}
            className="w-full rounded border border-solen-stone/40 bg-transparent px-3 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey focus:outline-none focus:ring-2 focus:ring-solen-black"
            placeholder="Min. 8 characters"
          />
          {errors.password && (
            <p className="font-ui text-xs text-red-500">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1">
          <label htmlFor="confirmPassword" className="font-ui text-sm text-solen-charcoal">
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register('confirmPassword')}
            className="w-full rounded border border-solen-stone/40 bg-transparent px-3 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey focus:outline-none focus:ring-2 focus:ring-solen-black"
            placeholder="••••••••"
          />
          {errors.confirmPassword && (
            <p className="font-ui text-xs text-red-500">{errors.confirmPassword.message}</p>
          )}
        </div>

        {serverError && (
          <p className="rounded bg-red-50 px-3 py-2 font-ui text-xs text-red-600">
            {serverError}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Updating…' : 'Update Password'}
        </Button>
      </form>
    </AuthForm>
  )
}
