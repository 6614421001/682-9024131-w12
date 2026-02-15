import TagTable from "../components/tag-table";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-base-200 via-base-300 to-base-200">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-base-300 bg-base-100/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="avatar placeholder">
              <div className="w-10 rounded-full bg-primary text-primary-content">
                <span className="font-bold">T</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold leading-none">Tag CRUD</h1>
                <span className="badge badge-primary badge-sm">w11</span>
              </div>
              <p className="text-xs opacity-70">Next.js App Router + Prisma</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span className="badge badge-outline">CRUD</span>
            <span className="badge badge-outline">Search</span>
            <span className="badge badge-outline">Paging</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="card bg-base-100 shadow-xl border border-base-300">
          <div className="card-body">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <h2 className="text-3xl font-bold">Manage Tags</h2>
                <p className="mt-1 text-base-content/70">
                  Search, add, edit, delete from your Tag table (id, tag_name)
                </p>
              </div>

              <div className="stats stats-vertical sm:stats-horizontal shadow border border-base-300 bg-base-200">
                <div className="stat">
                  <div className="stat-title">Table</div>
                  <div className="stat-value text-lg">tag</div>
                  <div className="stat-desc">id (int), tag_name (varchar)</div>
                </div>
                <div className="stat">
                  <div className="stat-title">Features</div>
                  <div className="stat-value text-lg">CRUD</div>
                  <div className="stat-desc">+ Search + Paging</div>
                </div>
              </div>
            </div>

            <div className="divider my-4" />

            {/* Main Widget */}
            <TagTable />
          </div>
        </div>

        <footer className="mt-6 text-center text-xs opacity-60">
          © {new Date().getFullYear()} — w11 Tag CRUD
        </footer>
      </div>
    </main>
  );
}
