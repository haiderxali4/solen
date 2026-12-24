import React from 'react'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/auth/admin'
import { AdminSidebar } from '@/components/admin/sidebar'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession()

  if (!session) {
    redirect('/admin/login')
  }

  return (
    <div className="flex min-h-screen bg-solen-off-white">
      <AdminSidebar
        role={session.role}
        email={session.email}
        permissions={session.permissions}
      />
      <main className="lg:ml-64 flex-1 min-w-0 overflow-auto pt-14 lg:pt-0">
        {children}
      </main>
    </div>
  )
}
