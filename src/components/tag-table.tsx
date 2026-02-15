"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Tag = { id: number; tag_name: string };

type ToastType = "success" | "error" | "info" | "warning";
type Toast = { id: string; type: ToastType; message: string };

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });

  const text = await res.text();
  const data = text
    ? (() => {
        try {
          return JSON.parse(text);
        } catch {
          return text;
        }
      })()
    : null;

  if (!res.ok) {
    const msg =
      typeof data === "string"
        ? data
        : data?.error || data?.message || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data as T;
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export default function TagTable() {
  const [rows, setRows] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);

  // toast
  const [toasts, setToasts] = useState<Toast[]>([]);
  const pushToast = (type: ToastType, message: string) => {
    const id = uid();
    setToasts((p) => [...p, { id, type, message }]);
    setTimeout(() => {
      setToasts((p) => p.filter((t) => t.id !== id));
    }, 2600);
  };

  // search
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);

  // create
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  // edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  // view modal
  const [viewOpen, setViewOpen] = useState(false);
  const [viewItem, setViewItem] = useState<Tag | null>(null);

  // delete confirm modal
  const [delOpen, setDelOpen] = useState(false);
  const [delId, setDelId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  // pagination (client)
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const pagedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, page]);

  const total = rows.length;

  async function loadAll(showToast = false) {
    setLoading(true);
    try {
      const data = await api<Tag[]>("/api/tag");
      setRows(data);
      setPage(1);
      if (showToast) pushToast("success", "Loaded tags successfully");
    } catch (e: any) {
      pushToast("error", `Load failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll(false);
  }, []);

  async function onSearch() {
    const query = q.trim();
    if (!query) {
      await loadAll(true);
      return;
    }
    setSearching(true);
    try {
      const data = await api<Tag[]>(
        `/api/tag/search?q=${encodeURIComponent(query)}`
      );
      setRows(data);
      setPage(1);
      pushToast("info", `Search result: ${data.length} row(s)`);
    } catch (e: any) {
      pushToast("error", `Search failed: ${e.message}`);
    } finally {
      setSearching(false);
    }
  }

  async function onClear() {
    setQ("");
    await loadAll(true);
  }

  async function onCreate() {
    const name = newName.trim();
    if (!name) return pushToast("warning", "กรอก tag_name ก่อน");
    setCreating(true);
    try {
      const created = await api<Tag>("/api/tag", {
        method: "POST",
        body: JSON.stringify({ tag_name: name }),
      });
      setNewName("");
      await loadAll(false);
      pushToast("success", `Created: id=${created.id} (${created.tag_name})`);
    } catch (e: any) {
      pushToast("error", `Create failed: ${e.message}`);
    } finally {
      setCreating(false);
    }
  }

  function openEdit(item: Tag) {
    setEditId(item.id);
    setEditName(item.tag_name);
    setEditOpen(true);
  }

  async function onSaveEdit() {
    if (editId == null) return;
    const name = editName.trim();
    if (!name) return pushToast("warning", "กรอก tag_name ก่อน");
    setSaving(true);
    try {
      const updated = await api<Tag>(`/api/tag/${editId}`, {
        method: "PUT",
        body: JSON.stringify({ tag_name: name }),
      });
      setEditOpen(false);
      setEditId(null);
      setEditName("");
      await loadAll(false);
      pushToast("success", `Updated: id=${updated.id} (${updated.tag_name})`);
    } catch (e: any) {
      pushToast("error", `Update failed: ${e.message}`);
    } finally {
      setSaving(false);
    }
  }

  function openDelete(id: number) {
    setDelId(id);
    setDelOpen(true);
  }

  async function onConfirmDelete() {
    if (delId == null) return;
    setDeleting(true);
    try {
      await api<{ ok: boolean }>(`/api/tag/${delId}`, { method: "DELETE" });
      setDelOpen(false);
      setDelId(null);
      await loadAll(false);
      pushToast("success", "Deleted successfully");
    } catch (e: any) {
      pushToast("error", `Delete failed: ${e.message}`);
    } finally {
      setDeleting(false);
    }
  }

  async function openView(id: number) {
    setViewOpen(true);
    setViewItem(null);
    try {
      const item = await api<Tag>(`/api/tag/${id}`);
      setViewItem(item);
    } catch (e: any) {
      pushToast("error", `View failed: ${e.message}`);
      setViewOpen(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Toasts */}
      <div className="toast toast-top toast-end z-[100]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`alert shadow ${
              t.type === "success"
                ? "alert-success"
                : t.type === "error"
                ? "alert-error"
                : t.type === "warning"
                ? "alert-warning"
                : "alert-info"
            }`}
          >
            <span className="text-sm">{t.message}</span>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Search */}
        <div className="lg:col-span-7">
          <div className="card bg-base-100 border border-base-300 shadow-sm">
            <div className="card-body p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">Search</h3>
                <span className="badge badge-outline">/api/tag/search</span>
              </div>

              <div className="join w-full mt-2">
                <input
                  className="input input-bordered join-item w-full"
                  placeholder="พิมพ์ tag_name เช่น nextjs"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onSearch();
                  }}
                />
                <button
                  className="btn btn-primary join-item"
                  onClick={onSearch}
                  disabled={searching}
                >
                  {searching ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    "Search"
                  )}
                </button>
                <button
                  className="btn join-item"
                  onClick={onClear}
                  disabled={loading}
                >
                  Clear
                </button>
              </div>

              <div className="mt-2 text-xs opacity-70">
                Tip: กด Enter เพื่อค้นหา
              </div>
            </div>
          </div>
        </div>

        {/* Create */}
        <div className="lg:col-span-5">
          <div className="card bg-base-100 border border-base-300 shadow-sm">
            <div className="card-body p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">Create</h3>
                <span className="badge badge-outline">POST /api/tag</span>
              </div>

              <div className="join w-full mt-2">
                <input
                  className="input input-bordered join-item w-full"
                  placeholder="tag_name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onCreate();
                  }}
                />
                <button
                  className="btn btn-success join-item"
                  onClick={onCreate}
                  disabled={creating}
                >
                  {creating ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : (
                    "Add"
                  )}
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between text-xs opacity-70">
                <span>กด Enter เพื่อเพิ่ม</span>
                <button className="link" onClick={() => loadAll(true)}>
                  Reload
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Bar */}
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-primary">Total: {total}</span>
          <span className="badge badge-outline">
            Page {page}/{pageCount}
          </span>
          {q.trim() && <span className="badge badge-info">Filter: {q.trim()}</span>}
        </div>

        <div className="text-xs opacity-60">
          CRUD (View / Edit / Delete) • Client paging
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-sm">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th className="w-[80px]">#</th>
              <th className="w-[120px]">ID</th>
              <th>tag_name</th>
              <th className="w-[280px] text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <>
                {Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={4}>
                      <div className="flex items-center gap-3 py-2">
                        <div className="skeleton h-4 w-10" />
                        <div className="skeleton h-4 w-20" />
                        <div className="skeleton h-4 flex-1" />
                        <div className="skeleton h-8 w-40" />
                      </div>
                    </td>
                  </tr>
                ))}
              </>
            )}

            {!loading &&
              pagedData.map((r, idx) => (
                <tr key={r.id}>
                  <td className="opacity-70">
                    {(page - 1) * pageSize + idx + 1}
                  </td>
                  <td className="font-mono font-semibold">{r.id}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{r.tag_name}</span>
                      <span className="badge badge-ghost badge-sm">tag</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <div className="join">
                      <button
                        className="btn btn-info btn-sm join-item"
                        onClick={() => openView(r.id)}
                      >
                        View
                      </button>
                      <button
                        className="btn btn-warning btn-sm join-item"
                        onClick={() => openEdit(r)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-error btn-sm join-item"
                        onClick={() => openDelete(r.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {!loading && pagedData.length === 0 && (
              <tr>
                <td colSpan={4} className="py-10">
                  <div className="text-center space-y-2">
                    <div className="text-lg font-semibold">No data</div>
                    <div className="text-sm opacity-60">
                      ลอง Clear หรือเพิ่มข้อมูลใหม่
                    </div>
                    <button className="btn btn-sm" onClick={onClear}>
                      Clear & Reload
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer: pagination */}
      <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
        <div className="text-sm opacity-70">
          Page <b>{page}</b> / {pageCount}
        </div>

        <div className="join">
          <button
            className="btn btn-sm join-item"
            onClick={() => setPage(1)}
            disabled={page <= 1}
          >
            « First
          </button>
          <button
            className="btn btn-sm join-item"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
          >
            ‹ Prev
          </button>
          <button
            className="btn btn-sm join-item"
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            disabled={page >= pageCount}
          >
            Next ›
          </button>
          <button
            className="btn btn-sm join-item"
            onClick={() => setPage(pageCount)}
            disabled={page >= pageCount}
          >
            Last »
          </button>
        </div>
      </div>

      {/* View Modal */}
      {viewOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">View Tag</h3>
              <span className="badge badge-outline">GET /api/tag/[id]</span>
            </div>

            <div className="mt-4">
              {!viewItem ? (
                <div className="flex items-center gap-2">
                  <span className="loading loading-spinner loading-sm"></span>
                  <span className="opacity-70">Loading...</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border border-base-300 p-3 bg-base-200">
                    <div className="flex justify-between">
                      <span className="opacity-70">ID</span>
                      <span className="font-mono font-semibold">
                        {viewItem.id}
                      </span>
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="opacity-70">tag_name</span>
                      <span className="font-semibold">{viewItem.tag_name}</span>
                    </div>
                  </div>

                  <div className="text-xs opacity-60">
                    คุณสามารถกด Edit ต่อได้จากหน้าหลัก
                  </div>
                </div>
              )}
            </div>

            <div className="modal-action">
              <button className="btn" onClick={() => setViewOpen(false)}>
                Close
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={() => setViewOpen(false)} />
        </div>
      )}

      {/* Edit Modal */}
      {editOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Edit Tag</h3>
              <span className="badge badge-outline">PUT /api/tag/[id]</span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="text-sm opacity-70">
                Editing ID:{" "}
                <span className="font-mono font-semibold">{editId}</span>
              </div>

              <label className="form-control">
                <div className="label">
                  <span className="label-text">tag_name</span>
                </div>
                <input
                  className="input input-bordered w-full"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="tag_name"
                />
              </label>
            </div>

            <div className="modal-action">
              <button
                className="btn"
                onClick={() => setEditOpen(false)}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={onSaveEdit}
                disabled={saving}
              >
                {saving ? (
                  <span className="flex items-center gap-2">
                    <span className="loading loading-spinner loading-sm" />
                    Saving...
                  </span>
                ) : (
                  "Save"
                )}
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop"
            onClick={() => !saving && setEditOpen(false)}
          />
        </div>
      )}

      {/* Delete Confirm Modal */}
      {delOpen && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg text-error">Confirm Delete</h3>
              <span className="badge badge-outline">DELETE /api/tag/[id]</span>
            </div>

            <div className="mt-4">
              <p className="opacity-80">
                คุณต้องการลบ Tag ID:{" "}
                <span className="font-mono font-semibold">{delId}</span> ใช่ไหม?
              </p>
              <p className="text-xs opacity-60 mt-2">
                การลบนี้ไม่สามารถกู้คืนได้
              </p>
            </div>

            <div className="modal-action">
              <button
                className="btn"
                onClick={() => setDelOpen(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn btn-error"
                onClick={onConfirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <span className="flex items-center gap-2">
                    <span className="loading loading-spinner loading-sm" />
                    Deleting...
                  </span>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>

          <div
            className="modal-backdrop"
            onClick={() => !deleting && setDelOpen(false)}
          />
        </div>
      )}

      {/* quick links */}
      <div className="text-xs opacity-60">
        Tip: ถ้าคุณมีหน้าอื่น เช่น{" "}
        <Link className="link" href="/create">
          /create
        </Link>{" "}
        ก็เข้าได้ แต่หน้านี้ CRUD+Search ครบแล้ว ✅
      </div>
    </div>
  );
}
