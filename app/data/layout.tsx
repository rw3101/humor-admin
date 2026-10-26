import { requireAdmin } from '@/lib/admin'
import { groupedResources } from '@/lib/resources'
import AdminHeader from '@/components/admin-header'
import DataSidebar from '@/components/data-sidebar'

export default async function DataLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin()
  const groups = groupedResources().map((g) => ({
    group: g.group,
    items: g.items.map((i) => ({ key: i.key, title: i.title })),
  }))

  return (
    <div className="min-h-screen">
      <AdminHeader current="/data" email={user.email} />
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row">
        <DataSidebar groups={groups} />
        <main className="flex min-w-0 flex-1 flex-col gap-5">{children}</main>
      </div>
    </div>
  )
}