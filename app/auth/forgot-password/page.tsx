'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { AuthForm } from '@/components/store/auth-form'
import { Button } from '@/components/ui/button'

const schema = z.object({
  email: z.string().email('Enter a valid email'),
})

type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = React.useState(false)
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function onSubmit(data: FormData) {
    setServerError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin}/auth/reset-password`,
    })

    if (error) {
      setServerError(error.message)
      return
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <AuthForm title="Check your email">
        <p className="text-center font-ui text-sm text-solen-grey">
          If that email exists in our system, we&apos;ve sent a password reset
          link. Check your inbox.
        </p>
        <div className="mt-6 text-center">
          <Link
            href="/auth/login"
            className="font-ui text-sm text-solen-black underline underline-offset-4 hover:text-solen-charcoal"
          >
            Back to Sign In
          </Link>
        </div>
      </AuthForm>
    )
  }

  return (
    <AuthForm title="Forgot Password">
      <p className="mb-6 text-center font-ui text-sm text-solen-grey">
        Enter your email and we&apos;ll send you a link to reset your password.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="email" className="font-ui text-sm text-solen-charcoal">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            {...register('email')}
            className="w-full rounded border border-solen-stone/40 bg-transparent px-3 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey focus:outline-none focus:ring-2 focus:ring-solen-black"
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="font-ui text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        {serverError && (
          <p className="rounded bg-red-50 px-3 py-2 font-ui text-xs text-red-600">
            {serverError}
          </p>
        )}

        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting} className="w-full">
          {isSubmitting ? 'Sending…' : 'Send Reset Link'}
        </Button>
      </form>

      <p className="mt-6 text-center font-ui text-sm text-solen-grey">
        Remembered it?{' '}
        <Link
          href="/auth/login"
          className="text-solen-black underline underline-offset-4 hover:text-solen-charcoal"
        >
          Back to Sign In
        </Link>
      </p>
    </AuthForm>
  )
}
