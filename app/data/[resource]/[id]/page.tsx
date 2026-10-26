/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin'
import { getResource } from '@/lib/resources'
import Notice from '@/components/notice'
import ResourceForm from '@/components/resource-form'
import { saveRow } from '../../actions'

export const dynamic = 'force-dynamic'

const pretty = (v: unknown): string | null => {
    if (v === null || v === undefined) return null
    if (typeof v !== 'string') return JSON.stringify(v, null, 2)
    try {
        const parsed = JSON.parse(v)
        return parsed && typeof parsed === 'object' ? JSON.stringify(parsed, null, 2) : v
    } catch {
        return v
    }
}

export default async function RowPage({
    params,
    searchParams,
}: {
    params: { resource: string; id: string }
    searchParams: { error?: string }
}) {
    const { supabase } = await requireAdmin()
    const r = getResource(params.resource)
    if (!r || (!r.canEdit && !r.canView)) notFound()

    const select = r.canEdit ? r.select : (r.detail?.select ?? '*')
    const { data } = await supabase.from(r.table).select(select).eq(r.pk, params.id).maybeSingle()
    const row = data as unknown as any
    if (!row) notFound()

    if (r.canEdit) {
        return (
            <div className="flex max-w-2xl flex-col gap-5">
                <a href={`/data/${r.key}`} className="text-sm underline">
                    ← Back to {r.title}
                </a>
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">Edit {r.singular}</h1>
                    {r.rowTitle && <p className="text-slate-600">{r.rowTitle(row)}</p>}
                </div>
                <Notice error={searchParams.error} />
                <ResourceForm
                    resource={r}
                    supabase={supabase}
                    row={row}
                    action={saveRow.bind(null, r.key, params.id)}
                    submitLabel="Save changes"
                />
            </div>
        )
    }

    return (
        <div className="flex max-w-4xl flex-col gap-5">
            <a href={`/data/${r.key}`} className="text-sm underline">
                ← Back to {r.title}
            </a>
            <h1 className="text-3xl font-extrabold tracking-tight">
                {r.singular.charAt(0).toUpperCase() + r.singular.slice(1)} #{String(row[r.pk])}
            </h1>

            <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
                {r.columns.map((c) => (
                    <div key={c.label}>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{c.label}</dt>
                        <dd className="mt-0.5 text-sm">{c.value(row)}</dd>
                    </div>
                ))}
            </dl>

            {(r.detail?.keys ?? []).map((k) => {
                const text = pretty(row[k])
                return (
                    <section key={k} className="flex flex-col gap-2">
                        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{k.replace(/_/g, ' ')}</h2>
                        {text ? (
                            <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-slate-100">
                                {text}
                            </pre>
                        ) : (
                            <p className="text-sm text-slate-500">Not recorded (this row was created before full logging was added).</p>
                        )}
                    </section>
                )
            })}
        </div>
    )
}