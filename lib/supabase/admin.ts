import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

let adminClient: ReturnType<typeof createClient<Database>> | undefined

export function getAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  
  if (!serviceRoleKey || !supabaseUrl) {
    // Return a mock client during build that returns empty results
    console.warn('Admin client unavailable - using mock')
    return {
      from: () => ({
        select: () => ({
          eq: () => ({ data: [], error: null }),
          order: () => ({ data: [], error: null }),
          limit: () => ({ data: [], error: null }),
          lt: () => ({ data: [], error: null }),
          single: () => ({ data: null, error: null }),
        }),
        insert: () => ({
          select: () => ({
            single: () => ({ data: null, error: new Error('Mock client') }),
          }),
        }),
        update: () => ({
          eq: () => ({ data: null, error: new Error('Mock client') }),
        }),
      }),
    } as any
  }

  if (adminClient) return adminClient

  adminClient = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return adminClient
}
