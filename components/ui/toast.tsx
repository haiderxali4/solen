'use client'

import * as React from 'react'
import * as RadixToast from '@radix-ui/react-toast'
import { cn } from '@/lib/utils/cn'

type ToastVariant = 'success' | 'error' | 'info'

interface ToastMessage {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

interface ToastContextValue {
  add: (msg: Omit<ToastMessage, 'id'>) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

// Singleton emitter so toast() can be called outside React tree.
type Listener = (msg: Omit<ToastMessage, 'id'>) => void
let _listener: Listener | null = null

function emit(msg: Omit<ToastMessage, 'id'>) {
  _listener?.(msg)
}

/** Imperatively show a toast from anywhere in the app. */
export function toast(msg: Omit<ToastMessage, 'id'>) {
  emit(msg)
}

const variantStyles: Record<ToastVariant, string> = {
  success: 'border-green-500 bg-green-50 text-green-900',
  error: 'border-red-500 bg-red-50 text-red-900',
  info: 'border-solen-stone bg-solen-off-white text-solen-black',
}

/** Mount once at the top of the layout. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([])

  const add = React.useCallback((msg: Omit<ToastMessage, 'id'>) => {
    setToasts((prev) => [
      ...prev,
      { ...msg, id: Math.random().toString(36).slice(2) },
    ])
  }, [])

  // Register the singleton listener.
  React.useEffect(() => {
    _listener = add
    return () => {
      _listener = null
    }
  }, [add])

  return (
    <ToastContext.Provider value={{ add }}>
      <RadixToast.Provider swipeDirection="right">
        {children}
        {toasts.map((t) => (
          <RadixToast.Root
            key={t.id}
            className={cn(
              'flex flex-col gap-1 rounded border p-4 shadow-md',
              'data-[state=open]:animate-in data-[state=closed]:animate-out',
              'data-[state=closed]:fade-out-80 data-[state=open]:slide-in-from-top-full',
              variantStyles[t.variant]
            )}
            onOpenChange={(open) => {
              if (!open) {
                setToasts((prev) => prev.filter((x) => x.id !== t.id))
              }
            }}
            defaultOpen
          >
            <RadixToast.Title className="text-sm font-semibold">
              {t.title}
            </RadixToast.Title>
            {t.description && (
              <RadixToast.Description className="text-xs opacity-80">
                {t.description}
              </RadixToast.Description>
            )}
            <RadixToast.Close className="absolute right-2 top-2 text-xs opacity-60 hover:opacity-100">
              ✕
            </RadixToast.Close>
          </RadixToast.Root>
        ))}
        <RadixToast.Viewport className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-full" />
      </RadixToast.Provider>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
