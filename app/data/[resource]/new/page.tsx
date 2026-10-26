import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin'
import { getResource } from '@/lib/resources'
import Notice from '@/components/notice'
import ResourceForm from '@/components/resource-form'
import { saveRow } from '../../actions'

export const dynamic = 'force-dynamic'

export default async function NewRowPage({
  params,
  searchParams,
}: {
  params: { resource: string }
  searchParams: { error?: string }
}) {
  const { supabase } = await requireAdmin()
  const r = getResource(params.resource)
  if (!r || !r.canCreate) notFound()

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <a href={`/data/${r.key}`} className="text-sm underline">
        ← Back to {r.title}
      </a>
      <h1 className="text-3xl font-extrabold tracking-tight">New {r.singular}</h1>
      <Notice error={searchParams.error} />
      <ResourceForm resource={r} supabase={supabase} action={saveRow.bind(null, r.key, null)} submitLabel="Create" />
    </div>
  )
}