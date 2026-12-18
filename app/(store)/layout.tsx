import React from 'react'
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { ToastProvider } from '@/components/ui/toast'
import { CartProvider } from '@/lib/store/cart-context'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <ToastProvider>
        <Navbar />
        <main className="min-h-screen pt-16">{children}</main>
        <Footer />
      </ToastProvider>
    </CartProvider>
  )
}
