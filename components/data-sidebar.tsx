'use client'

import { usePathname } from 'next/navigation'

export default function DataSidebar({
  groups,
}: {
  groups: { group: string; items: { key: string; title: string }[] }[]
}) {
  const path = usePathname()

  return (
    <nav className="md:sticky md:top-6 md:w-56 md:shrink-0 md:self-start">
      <a
        href="/data"
        className={`mb-4 block rounded-lg px-3 py-1.5 text-sm font-semibold ${
          path === '/data' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100'
        }`}
      >
        All data
      </a>
      {groups.map((g) => (
        <div key={g.group} className="mb-4">
          <p className="mb-1 px-3 text-xs font-bold uppercase tracking-wide text-slate-400">{g.group}</p>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((i) => {
              const href = `/data/${i.key}`
              const active = path === href || path.startsWith(`${href}/`)
              return (
                <li key={i.key}>
                  <a
                    href={href}
                    className={`block rounded-lg px-3 py-1.5 text-sm font-medium ${
                      active ? 'bg-indigo-600 text-white' : 'hover:bg-slate-100'
                    }`}
                  >
                    {i.title}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}