import { createClient } from '@supabase/supabase-js'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnySupabaseClient = any

let adminClient: AnySupabaseClient | undefined

export function getAdminClient(): AnySupabaseClient {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!serviceRoleKey || !supabaseUrl) {
    console.warn('Admin client unavailable - using mock')
    const chain: AnySupabaseClient = {
      select: () => chain,
      eq: () => chain,
      neq: () => chain,
      in: () => chain,
      or: () => chain,
      lt: () => chain,
      gte: () => chain,
      lte: () => chain,
      order: () => chain,
      limit: () => chain,
      range: () => chain,
      single: async () => ({ data: null, error: null }),
      maybeSingle: async () => ({ data: null, error: null }),
      insert: () => chain,
      update: () => chain,
      upsert: () => chain,
      delete: () => chain,
      then: (resolve: (val: { data: unknown[]; error: null; count: number }) => void) =>
        resolve({ data: [], error: null, count: 0 }),
    }
    return {
      from: () => chain,
      rpc: async () => ({ data: null, error: null }),
      auth: {
        admin: {
          listUsers: async () => ({ data: { users: [] }, error: null }),
          inviteUserByEmail: async () => ({ data: null, error: new Error('Mock client') }),
          updateUserById: async () => ({ data: null, error: new Error('Mock client') }),
        },
      },
      storage: {
        from: () => ({
          upload: async () => ({ data: null, error: new Error('Mock client') }),
          getPublicUrl: () => ({ data: { publicUrl: '' } }),
          remove: async () => ({ data: null, error: null }),
        }),
      },
    }
  }

  if (adminClient) return adminClient

  adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  return adminClient
}
