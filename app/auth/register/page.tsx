'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { AuthForm } from '@/components/store/auth-form'
import { Button } from '@/components/ui/button'

const schema = z
  .object({
    full_name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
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
    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.full_name },
      },
    })

    if (error) {
      setServerError(error.message)
      return
    }

    setSubmitted(true)
  }

  async function handleGoogleLogin() {
    const supabase = createClient()
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  if (submitted) {
    return (
      <AuthForm title="Check your email">
        <p className="text-center font-ui text-sm text-solen-grey">
          We&apos;ve sent a confirmation link to your email address. Click it to
          activate your account.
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
    <AuthForm title="Create Account">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="full_name" className="font-ui text-sm text-solen-charcoal">
            Full Name
          </label>
          <input
            id="full_name"
            type="text"
            autoComplete="name"
            {...register('full_name')}
            className="w-full rounded border border-solen-stone/40 bg-transparent px-3 py-2 font-ui text-sm text-solen-black placeholder:text-solen-grey focus:outline-none focus:ring-2 focus:ring-solen-black"
            placeholder="Your name"
          />
          {errors.full_name && (
            <p className="font-ui text-xs text-red-500">{errors.full_name.message}</p>
          )}
        </div>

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

        <div className="space-y-1">
          <label htmlFor="password" className="font-ui text-sm text-solen-charcoal">
            Password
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
            Confirm Password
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
          {isSubmitting ? 'Creating account…' : 'Create Account'}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-solen-stone/30" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-white px-3 font-ui text-xs text-solen-grey">or</span>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={handleGoogleLogin}
        className="w-full"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path d="M17.64 9.2a10 10 0 00-.16-1.84H9v3.48h4.84a4.14 4.14 0 01-1.8 2.72v2.26h2.92C16.66 14.25 17.64 11.93 17.64 9.2z" fill="#4285F4" />
          <path d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26a5.4 5.4 0 01-8.08-2.85H.96v2.33A9 9 0 009 18z" fill="#34A853" />
          <path d="M3.96 10.71A5.41 5.41 0 013.96 7.3V4.97H.96a9 9 0 000 8.07l3-2.33z" fill="#FBBC05" />
          <path d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58A9 9 0 00.96 4.97l3 2.33C4.63 5.1 6.6 3.58 9 3.58z" fill="#EA4335" />
        </svg>
        Continue with Google
      </Button>

      <p className="mt-6 text-center font-ui text-sm text-solen-grey">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-solen-black underline underline-offset-4 hover:text-solen-charcoal">
          Sign in
        </Link>
      </p>
    </AuthForm>
  )
}
