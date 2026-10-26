'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/admin'
import { getResource, type Field } from '@/lib/resources'

function fail(path: string, message: string): never {
    redirect(`${path}${path.includes('?') ? '&' : '?'}error=${encodeURIComponent(message)}`)
}

function readPayload(fields: Field[], formData: FormData, back: string) {
  const out: Record<string, unknown> = {}
  for (const f of fields) {
    const raw = formData.get(f.name)

    if (f.type === 'boolean') {
      out[f.name] = raw === 'on'
      continue
    }

    let v = typeof raw === 'string' ? raw.trim() : ''
    if (f.lowercase) v = v.toLowerCase()
    if (v.length > 5000) fail(back, `${f.label} is too long.`)

    if (v === '') {
      if (f.required) fail(back, `${f.label} is required.`)
      out[f.name] = null
      continue
    }

    const problem = f.validate?.(v)
    if (problem) fail(back, problem)

    if (f.type === 'number') {
      const n = Number(v)
      if (!Number.isInteger(n)) fail(back, `${f.label} must be a whole number.`)
      if (f.min !== undefined && n < f.min) fail(back, `${f.label} must be at least ${f.min}.`)
      out[f.name] = n
    } else if (f.type === 'select') {
      out[f.name] = /^\d+$/.test(v) ? Number(v) : v
    } else {
      out[f.name] = v
    }
  }
  return out
}

// CREATE (id = null) or UPDATE (id = row key)
export async function saveRow(resourceKey: string, id: string | null, formData: FormData) {
    const { supabase } = await requireAdmin()
    const r = getResource(resourceKey)
    if (!r) fail('/data', 'Unknown resource.')

    const list = `/data/${r.key}`
    const back = id ? `${list}/${id}` : `${list}/new`
    if (id ? !r.canEdit : !r.canCreate) fail(list, 'Not allowed.')

    const payload = readPayload(r.fields, formData, back)

    if (id) {
        const { data, error } = await supabase
            .from(r.table)
            .update({ ...payload, ...(r.extraOnUpdate?.() ?? {}) })
            .eq(r.pk, id)
            .select(r.pk)
        if (error) fail(back, error.code === '23505' ? `Another ${r.singular} already has that value.` : error.message)
        if (!data?.length) fail(back, 'Row not found or not allowed.')
    } else {
        const { error } = await supabase.from(r.table).insert(payload)
        if (error) fail(back, error.code === '23505' ? `That ${r.singular} already exists.` : error.message)
    }

    revalidatePath(list)
    redirect(`${list}?ok=${encodeURIComponent(id ? 'Changes saved.' : 'Created.')}`)
}

// DELETE
export async function deleteRow(resourceKey: string, id: string) {
    const { supabase } = await requireAdmin()
    const r = getResource(resourceKey)
    if (!r) fail('/data', 'Unknown resource.')

    const list = `/data/${r.key}`
    if (!r.canDelete) fail(list, 'Deleting is not allowed here.')

    const { data, error } = await supabase.from(r.table).delete().eq(r.pk, id).select(r.pk)
    if (error) {
        fail(list, error.code === '23503' ? (r.deleteWarning ?? 'Other records still depend on this row.') : error.message)
    }
    if (!data?.length) fail(list, 'Row not found or not allowed.')

    revalidatePath(list)
    redirect(`${list}?ok=${encodeURIComponent('Deleted.')}`)
}