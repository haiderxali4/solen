import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock environment variables
vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://test.supabase.co')
vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key')
vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-role-key')

// Mock @supabase/ssr browser client
vi.mock('@supabase/ssr', () => ({
  createBrowserClient: vi.fn(() => ({ type: 'browser-client' })),
  createServerClient: vi.fn(() => ({ type: 'server-client' })),
}))

// Mock @supabase/supabase-js
vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({ type: 'admin-client' })),
}))

describe('lib/supabase/client', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('createClient returns a browser client', async () => {
    const { createBrowserClient } = await import('@supabase/ssr')
    const { createClient } = await import('@/lib/supabase/client')
    const client = createClient()
    expect(createBrowserClient).toHaveBeenCalledWith(
      'https://test.supabase.co',
      'test-anon-key'
    )
    expect(client).toBeDefined()
  })

  it('createClient is a singleton — returns same instance on second call', async () => {
    const { createClient } = await import('@/lib/supabase/client')
    const a = createClient()
    const b = createClient()
    expect(a).toBe(b)
  })
})

describe('lib/supabase/admin', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('getAdminClient returns a client when service role key is set', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'test-service-role-key')
    const { getAdminClient } = await import('@/lib/supabase/admin')
    const client = getAdminClient()
    expect(client).toBeDefined()
  })

  it('getAdminClient returns mock when SUPABASE_SERVICE_ROLE_KEY is missing', async () => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '')
    const { getAdminClient } = await import('@/lib/supabase/admin')
    const client = getAdminClient()
    // Should return a mock client instead of throwing
    expect(client).toBeDefined()
    expect(client.from).toBeDefined()
  })
})

describe('lib/supabase/middleware', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('updateSession creates a server client and returns supabaseResponse and user', async () => {
    const { createServerClient } = await import('@supabase/ssr')
    const mockGetUser = vi.fn().mockResolvedValue({ data: { user: null } })
    ;(createServerClient as ReturnType<typeof vi.fn>).mockReturnValue({
      auth: { getUser: mockGetUser },
    })

    const { updateSession } = await import('@/lib/supabase/middleware')

    const mockRequest = {
      cookies: {
        getAll: vi.fn().mockReturnValue([]),
        set: vi.fn(),
      },
    } as unknown as import('next/server').NextRequest

    const result = await updateSession(mockRequest)
    expect(result).toHaveProperty('supabaseResponse')
    expect(result).toHaveProperty('user')
    expect(result.user).toBeNull()
  })
})
