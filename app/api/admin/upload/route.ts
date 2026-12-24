import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin, logAdminActivity } from '@/lib/auth/admin'
import { getAdminClient } from '@/lib/supabase/admin'

const ALLOWED_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
])
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

export async function POST(request: NextRequest) {
  const auth = await requireAdmin('products:write')
  if (!auth.ok) return auth.response

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const folder = String(formData.get('folder') || 'products').replace(/[^a-z0-9-_]/gi, '')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 })
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Use PNG, JPEG, WebP, or SVG.' },
        { status: 400 }
      )
    }
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds 5 MB limit.' },
        { status: 400 }
      )
    }

    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png'
    const objectPath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

    const adminClient = getAdminClient()
    const buffer = Buffer.from(await file.arrayBuffer())

    const { error: uploadErr } = await adminClient.storage
      .from('product-media')
      .upload(objectPath, buffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadErr) {
      return NextResponse.json({ error: uploadErr.message }, { status: 500 })
    }

    const { data: urlData } = adminClient.storage
      .from('product-media')
      .getPublicUrl(objectPath)

    await logAdminActivity({
      session: auth.session,
      action: 'upload_media',
      resourceType: 'storage',
      resourceId: objectPath,
      newValue: { url: urlData.publicUrl, size: file.size, type: file.type },
    })

    return NextResponse.json({
      url: urlData.publicUrl,
      path: objectPath,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    )
  }
}
