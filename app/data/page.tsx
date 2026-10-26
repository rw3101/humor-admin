import { requireAdmin } from '@/lib/admin'
import { groupedResources } from '@/lib/resources'

export const dynamic = 'force-dynamic'

export default async function DataHome() {
  await requireAdmin()
  const groups = groupedResources()

  return (
    <>
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Data</h1>
        <p className="text-slate-600">Manage the tables behind the app.</p>
      </div>
      {groups.map((g) => (
        <section key={g.group} className="flex flex-col gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wide text-slate-400">{g.group}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {g.items.map((i) => (
              <a
                key={i.key}
                href={`/data/${i.key}`}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300"
              >
                <p className="font-extrabold tracking-tight">{i.title}</p>
                <p className="text-sm text-slate-600">{i.description}</p>
              </a>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}