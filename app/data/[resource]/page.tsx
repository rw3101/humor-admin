/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin'
import { getResource } from '@/lib/resources'
import ConfirmButton from '@/components/confirm-button'
import Notice from '@/components/notice'
import { deleteRow } from '../actions'

export const dynamic = 'force-dynamic'

export default async function ResourceListPage({
    params,
    searchParams,
}: {
    params: { resource: string }
    searchParams: { ok?: string; error?: string;[key: string]: string | undefined }
}) {
    const { supabase } = await requireAdmin()
    const r = getResource(params.resource)
    if (!r) notFound()

    const filterValue = r.filter ? searchParams[r.filter.param] : undefined
    const filterOn = !!r.filter && !!filterValue && /^\d+$/.test(filterValue)

    const base = supabase.from(r.table).select(r.select)
    const { data, error } = await (filterOn ? base.eq(r.filter!.column, filterValue!) : base)
        .order(r.orderBy, { ascending: r.ascending ?? false })
        .limit(200)
    const rows = (data ?? []) as unknown as any[]
    const hasActions = r.canEdit || r.canDelete || r.canView
    const readOnly = !r.canCreate && !r.canEdit && !r.canDelete

    return (
        <>
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">{r.title}</h1>
                    <p className="text-slate-600">
                        {r.description} · {rows.length}
                        {rows.length === 200 ? '+' : ''} {rows.length === 1 ? 'row' : 'rows'}
                        {readOnly ? ' · read-only' : ''}
                    </p>
                </div>
                {r.canCreate && (
                    <a
                        href={`/data/${r.key}/new`}
                        className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                        + New {r.singular}
                    </a>
                )}
            </div>

            <Notice ok={searchParams.ok} error={searchParams.error ?? error?.message} />

            {filterOn && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm">
                    <span className="font-semibold text-indigo-900">Filtered:</span>
                    <span>{rows[0] && r.rowTitle ? r.rowTitle(rows[0]) : `#${filterValue}`}</span>
                    <a href={`/data/${r.key}`} className="ml-auto font-semibold underline">
                        Show all
                    </a>
                </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            {r.columns.map((c) => (
                                <th key={c.label} className={`px-4 py-3 ${c.align === 'right' ? 'text-right' : ''}`}>
                                    {c.label}
                                </th>
                            ))}
                            {hasActions && <th className="px-4 py-3 text-right">Actions</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={String(row[r.pk])} className="border-b border-slate-100 last:border-0">
                                {r.columns.map((c) => (
                                    <td key={c.label} className={`px-4 py-3 ${c.align === 'right' ? 'text-right' : ''}`}>
                                        {c.value(row)}
                                    </td>
                                ))}
                                {hasActions && (
                                    <td className="px-4 py-3">
                                        <form className="flex items-center justify-end gap-2">
                                            {r.canView && !r.canEdit && (
                                                <a
                                                    href={`/data/${r.key}/${row[r.pk]}`}
                                                    className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                                                >
                                                    View
                                                </a>
                                            )}
                                            {r.canEdit && (
                                                <a
                                                    href={`/data/${r.key}/${row[r.pk]}`}
                                                    className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-100"
                                                >
                                                    Edit
                                                </a>
                                            )}
                                            {r.canDelete && (
                                                <ConfirmButton
                                                    action={deleteRow.bind(null, r.key, String(row[r.pk]))}
                                                    message={`Delete this ${r.singular}? This cannot be undone.`}
                                                    className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                                                >
                                                    Delete
                                                </ConfirmButton>
                                            )}
                                        </form>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
                {rows.length === 0 && !error && <p className="p-6 text-center text-slate-500">Nothing here yet.</p>}
            </div>
        </>
    )
}