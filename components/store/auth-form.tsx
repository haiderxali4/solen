import * as React from 'react'
import { Logo } from '@/components/ui/logo'

interface AuthFormProps {
  title: string
  children: React.ReactNode
}

export function AuthForm({ title, children }: AuthFormProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-solen-off-white px-4 py-12">
      <div className="w-full max-w-md rounded-[2px] border border-solen-stone/30 bg-solen-white px-8 py-10">
        <div className="mb-8 flex flex-col items-center gap-3">
          <Logo size="md" variant="dark" />
          <h1 className="font-editorial text-3xl font-light text-solen-black">{title}</h1>
        </div>
        {children}
      </div>
    </div>
  )
}
