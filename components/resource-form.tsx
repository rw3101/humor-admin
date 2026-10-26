/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Field, Resource } from '@/lib/resources'

const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm'

async function optionsFor(supabase: any, f: Field) {
    if (!f.options) return []
    const { table, value, label } = f.options
    const { data } = await supabase.from(table).select(`${value}, ${label}`).order(label)
    return (data ?? []) as any[]
}

export default async function ResourceForm({
    resource,
    supabase,
    row,
    action,
    submitLabel,
}: {
    resource: Resource
    supabase: any
    row?: any
    action: (formData: FormData) => void | Promise<void>
    submitLabel: string
}) {
    const optionLists = await Promise.all(resource.fields.map((f) => optionsFor(supabase, f)))

    return (
        <form action={action} className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {resource.fields.map((f, i) => {
                const current = row ? row[f.name] : f.initial
                return (
                    <div key={f.name}>
                        {f.type === 'boolean' ? (
                            <label className="flex items-center gap-2 text-sm font-semibold">
                                <input type="checkbox" name={f.name} defaultChecked={!!current} className="h-4 w-4" />
                                {f.label}
                            </label>
                        ) : (
                            <>
                                <label htmlFor={f.name} className="mb-1 block text-sm font-semibold">
                                    {f.label}
                                    {f.required && <span className="text-red-500"> *</span>}
                                </label>
                                {f.type === 'textarea' ? (
                                    <textarea id={f.name} name={f.name} rows={4} defaultValue={current ?? ''} className={input} />
                                ) : f.type === 'select' ? (
                                    <select id={f.name} name={f.name} defaultValue={String(current ?? '')} className={input}>
                                        {!f.required && <option value="">None</option>}
                                        {f.required && !current && <option value="">Choose…</option>}
                                        {optionLists[i].map((o: any) => (
                                            <option key={String(o[f.options!.value])} value={String(o[f.options!.value])}>
                                                {o[f.options!.label]}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    <input
                                        id={f.name}
                                        name={f.name}
                                        type={f.type === 'number' ? 'number' : f.type === 'email' ? 'email' : 'text'}
                                        step={f.type === 'number' ? 1 : undefined}
                                        defaultValue={current ?? ''}
                                        className={input}
                                        min={f.type === 'number' ? f.min : undefined}
                                    />
                                )}
                            </>
                        )}
                        {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
                    </div>
                )
            })}

            <div className="flex items-center gap-3">
                <button type="submit" className="rounded-full bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-500">
                    {submitLabel}
                </button>
                <a href={`/data/${resource.key}`} className="text-sm underline">
                    Cancel
                </a>
            </div>
        </form>
    )
}