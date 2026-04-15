"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronUp,
  ChevronDown,
  X,
  Check,
  ExternalLink,
  MousePointerClick,
  Loader2,
  GripVertical,
  Globe,
  ImagePlus,
  Upload,
} from "lucide-react";

// ─── Types ───────────────────────────────────────────
interface LinkItem {
  id: number;
  title: string;
  url: string;
  icon: string;
  group_id: number;
  order: number;
  clicks: number;
}

interface Group {
  id: number;
  name: string;
  order: number;
  links: LinkItem[];
}

// ─── Component ───────────────────────────────────────
export default function DashboardPage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit states
  const [editingGroupId, setEditingGroupId] = useState<number | null>(null);
  const [editGroupName, setEditGroupName] = useState("");
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");

  // Link edit states
  const [editingLinkId, setEditingLinkId] = useState<number | null>(null);
  const [editLinkForm, setEditLinkForm] = useState<LinkFormData>({ title: "", url: "", icon: "", group_id: 0 });
  const [addingLinkGroupId, setAddingLinkGroupId] = useState<number | null>(null);
  const [newLinkForm, setNewLinkForm] = useState({ title: "", url: "", icon: "" });

  const [saving, setSaving] = useState(false);

  // ─── Fetch Data ──────────────────────────────
  const fetchGroups = useCallback(async () => {
    try {
      const res = await fetch("/api/groups");
      if (res.ok) {
        const data = await res.json();
        setGroups(data);
      } else {
        setError("Failed to load data");
      }
    } catch {
      setError("Connection error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  // ─── Group CRUD ──────────────────────────────
  async function createGroup() {
    if (!newGroupName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newGroupName.trim() }),
      });
      if (res.ok) {
        setNewGroupName("");
        setAddingGroup(false);
        await fetchGroups();
      }
    } finally {
      setSaving(false);
    }
  }

  async function updateGroup(id: number) {
    if (!editGroupName.trim()) return;
    setSaving(true);
    try {
      await fetch(`/api/groups/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editGroupName.trim() }),
      });
      setEditingGroupId(null);
      await fetchGroups();
    } finally {
      setSaving(false);
    }
  }

  async function deleteGroup(id: number) {
    if (!confirm("Delete this group and all its links?")) return;
    setSaving(true);
    try {
      await fetch(`/api/groups/${id}`, { method: "DELETE" });
      await fetchGroups();
    } finally {
      setSaving(false);
    }
  }

  async function moveGroup(index: number, direction: "up" | "down") {
    const newGroups = [...groups];
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= newGroups.length) return;

    [newGroups[index], newGroups[swapIndex]] = [newGroups[swapIndex], newGroups[index]];
    const items = newGroups.map((g, i) => ({ id: g.id, order: i }));

    setSaving(true);
    try {
      await fetch("/api/groups/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      await fetchGroups();
    } finally {
      setSaving(false);
    }
  }

  // ─── Link CRUD ───────────────────────────────
  async function createLink(groupId: number) {
    if (!newLinkForm.title.trim() || !newLinkForm.url.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newLinkForm.title.trim(),
          url: newLinkForm.url.trim(),
          icon: newLinkForm.icon,
          groupId,
        }),
      });
      if (res.ok) {
        setNewLinkForm({ title: "", url: "", icon: "" });
        setAddingLinkGroupId(null);
        await fetchGroups();
      }
    } finally {
      setSaving(false);
    }
  }

  async function updateLink(id: number) {
    if (!editLinkForm.title.trim() || !editLinkForm.url.trim()) return;
    setSaving(true);
    try {
      await fetch(`/api/links/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editLinkForm),
      });
      setEditingLinkId(null);
      await fetchGroups();
    } finally {
      setSaving(false);
    }
  }

  async function deleteLink(id: number) {
    if (!confirm("Delete this link?")) return;
    setSaving(true);
    try {
      await fetch(`/api/links/${id}`, { method: "DELETE" });
      await fetchGroups();
    } finally {
      setSaving(false);
    }
  }

  async function moveLink(group: Group, linkIndex: number, direction: "up" | "down") {
    const links = [...group.links];
    const swapIndex = direction === "up" ? linkIndex - 1 : linkIndex + 1;
    if (swapIndex < 0 || swapIndex >= links.length) return;

    [links[linkIndex], links[swapIndex]] = [links[swapIndex], links[linkIndex]];
    const items = links.map((l, i) => ({ id: l.id, order: i }));

    setSaving(true);
    try {
      await fetch("/api/links/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      await fetchGroups();
    } finally {
      setSaving(false);
    }
  }

  // ─── Render ──────────────────────────────────
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-oss-blue" size={32} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Groups & Links</h1>
          <p className="text-sm text-gray-500">
            Manage your link page content
          </p>
        </div>
        <button
          onClick={() => setAddingGroup(true)}
          className="flex items-center gap-2 bg-oss-blue text-white px-4 py-2.5 rounded-lg text-sm font-medium
            hover:bg-oss-blue-dark active:scale-[0.98] transition-all cursor-pointer"
        >
          <Plus size={16} />
          Add Group
        </button>
      </div>

      {error && (
        <p className="text-red-500 bg-red-50 px-4 py-3 rounded-lg text-sm">
          {error}
        </p>
      )}

      {/* New Group Form */}
      {addingGroup && (
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <h3 className="font-medium text-gray-900 mb-3">New Group</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name"
              onKeyDown={(e) => e.key === "Enter" && createGroup()}
              autoFocus
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-oss-blue/50 focus:border-oss-blue"
            />
            <button
              onClick={createGroup}
              disabled={saving || !newGroupName.trim()}
              className="px-3 py-2 bg-oss-blue text-white rounded-lg text-sm
                hover:bg-oss-blue-dark transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Check size={16} />
            </button>
            <button
              onClick={() => { setAddingGroup(false); setNewGroupName(""); }}
              className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm
                hover:bg-gray-200 transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Groups List */}
      {groups.length === 0 && !addingGroup && (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
          <p className="text-gray-400 text-lg mb-2">No groups yet</p>
          <p className="text-gray-400 text-sm">
            Click &quot;Add Group&quot; to get started
          </p>
        </div>
      )}

      {groups.map((group, groupIndex) => (
        <div
          key={group.id}
          className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden"
        >
          {/* Group Header */}
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {editingGroupId === group.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      value={editGroupName}
                      onChange={(e) => setEditGroupName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && updateGroup(group.id)}
                      autoFocus
                      className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm
                        focus:outline-none focus:ring-2 focus:ring-oss-blue/50"
                    />
                    <button
                      onClick={() => updateGroup(group.id)}
                      className="p-1 text-oss-blue hover:bg-oss-blue/10 rounded cursor-pointer"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      onClick={() => setEditingGroupId(null)}
                      className="p-1 text-gray-400 hover:bg-gray-200 rounded cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <>
                    <GripVertical size={14} className="text-gray-400 flex-shrink-0" />
                    <h3 className="font-semibold text-gray-900 truncate">
                      {group.name}
                    </h3>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => moveGroup(groupIndex, "up")}
                  disabled={groupIndex === 0 || saving}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors disabled:opacity-30 cursor-pointer"
                  title="Move up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  onClick={() => moveGroup(groupIndex, "down")}
                  disabled={groupIndex === groups.length - 1 || saving}
                  className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded transition-colors disabled:opacity-30 cursor-pointer"
                  title="Move down"
                >
                  <ChevronDown size={14} />
                </button>
                <button
                  onClick={() => {
                    setEditingGroupId(group.id);
                    setEditGroupName(group.name);
                  }}
                  className="p-1.5 text-gray-400 hover:text-oss-blue hover:bg-oss-blue/10 rounded transition-colors cursor-pointer"
                  title="Edit group"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => deleteGroup(group.id)}
                  disabled={saving}
                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                  title="Delete group"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Links */}
          <div className="p-4">
            <div className="flex flex-col gap-2">
              {group.links.map((link, linkIndex) =>
                editingLinkId === link.id ? (
                  <EditLinkForm
                    key={link.id}
                    initial={{ title: link.title, url: link.url, icon: link.icon, group_id: link.group_id }}
                    groups={groups}
                    saving={saving}
                    onSave={(data: LinkFormData) => {
                      setEditLinkForm(data);
                      updateLink(link.id);
                    }}
                    onCancel={() => setEditingLinkId(null)}
                  />
                ) : (
                  <div
                    key={link.id}
                    className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 rounded-lg group"
                  >
                    {/* Link icon/preview */}
                    <div className="w-8 h-8 rounded flex items-center justify-center flex-shrink-0 bg-oss-blue/10 overflow-hidden">
                      {link.icon && link.icon.startsWith("/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={link.icon}
                          alt=""
                          width={32}
                          height={32}
                          className="w-8 h-8 object-cover"
                        />
                      ) : (
                        <Globe size={16} className="text-oss-blue" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {link.title}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{link.url}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                      <MousePointerClick size={12} />
                      <span>{link.clicks}</span>
                    </div>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-gray-400 hover:text-oss-blue hover:bg-oss-blue/10 rounded transition-colors"
                    >
                      <ExternalLink size={13} />
                    </a>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => moveLink(group, linkIndex, "up")}
                        disabled={linkIndex === 0 || saving}
                        className="p-1 text-gray-300 hover:text-gray-600 rounded transition-colors disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronUp size={12} />
                      </button>
                      <button
                        onClick={() => moveLink(group, linkIndex, "down")}
                        disabled={linkIndex === group.links.length - 1 || saving}
                        className="p-1 text-gray-300 hover:text-gray-600 rounded transition-colors disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronDown size={12} />
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        setEditingLinkId(link.id);
                        setEditLinkForm({
                          title: link.title,
                          url: link.url,
                          icon: link.icon,
                          group_id: link.group_id,
                        });
                      }}
                      className="p-1 text-gray-300 hover:text-oss-blue hover:bg-oss-blue/10 rounded transition-colors cursor-pointer"
                    >
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => deleteLink(link.id)}
                      disabled={saving}
                      className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )
              )}
            </div>

            {/* Add Link */}
            {addingLinkGroupId === group.id ? (
              <NewLinkForm
                saving={saving}
                value={newLinkForm}
                onChange={setNewLinkForm}
                onSave={() => createLink(group.id)}
                onCancel={() => {
                  setAddingLinkGroupId(null);
                  setNewLinkForm({ title: "", url: "", icon: "" });
                }}
              />
            ) : (
              <button
                onClick={() => {
                  setAddingLinkGroupId(group.id);
                  setNewLinkForm({ title: "", url: "", icon: "" });
                }}
                className="mt-3 w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gray-200
                  rounded-lg text-sm text-gray-400 hover:text-oss-blue hover:border-oss-blue/30 transition-colors cursor-pointer"
              >
                <Plus size={14} />
                Add Link
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────

interface LinkFormData {
  title: string;
  url: string;
  icon: string;
  group_id: number;
}

interface NewLinkFormProps {
  saving: boolean;
  onSave: () => void;
  onCancel: () => void;
}

interface EditLinkFormProps {
  saving: boolean;
  onSave: (data: LinkFormData) => void;
  onCancel: () => void;
}

// ─── Image Upload Hook ──────────────────────────────
function useImageUpload() {
  const [uploading, setUploading] = useState(false);

  async function upload(file: File): Promise<string> {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }
      const data = await res.json();
      return data.url as string;
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading };
}

// ─── Image Upload Field ────────────────────────────
function ImageUploadField({
  currentIcon,
  onUploaded,
  onRemove,
  uploading,
}: {
  currentIcon: string;
  onUploaded: (url: string) => void;
  onRemove: () => void;
  uploading: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Upload failed");
        return;
      }
      const data = await res.json();
      onUploaded(data.url);
    } catch {
      alert("Upload failed");
    }
  }

  return (
    <div className="flex items-center gap-3">
      {/* Preview */}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-10 h-10 rounded-lg border-2 border-dashed border-gray-300 hover:border-oss-blue
          flex items-center justify-center overflow-hidden transition-colors cursor-pointer flex-shrink-0"
      >
        {currentIcon && currentIcon.startsWith("/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentIcon}
            alt="Logo"
            width={40}
            height={40}
            className="w-10 h-10 object-cover"
          />
        ) : (
          <ImagePlus size={18} className="text-gray-400" />
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />

      <div className="flex flex-col flex-1 min-w-0">
        <span className="text-xs text-gray-500">
          {uploading
            ? "Uploading..."
            : currentIcon
              ? "Logo uploaded — click to change"
              : "Click to upload a logo"}
        </span>
        {currentIcon && currentIcon.startsWith("/") && (
          <button
            type="button"
            onClick={onRemove}
            className="text-xs text-red-400 hover:text-red-600 transition-colors cursor-pointer text-left"
          >
            Remove logo
          </button>
        )}
      </div>

      {uploading && (
        <Loader2 size={16} className="animate-spin text-oss-blue flex-shrink-0" />
      )}
    </div>
  );
}

function NewLinkForm({
  saving,
  value,
  onChange,
  onSave,
  onCancel,
}: NewLinkFormProps & {
  value: { title: string; url: string; icon: string };
  onChange: (v: { title: string; url: string; icon: string }) => void;
}) {
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        onChange({ ...value, icon: data.url });
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-3 p-3 bg-oss-blue/5 rounded-lg border border-oss-blue/20">
      <div className="flex flex-col gap-2">
        <input
          type="text"
          value={value.title}
          onChange={(e) => onChange({ ...value, title: e.target.value })}
          placeholder="Link title"
          autoFocus
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-oss-blue/50 focus:border-oss-blue"
        />
        <input
          type="url"
          value={value.url}
          onChange={(e) => onChange({ ...value, url: e.target.value })}
          placeholder="https://example.com"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-oss-blue/50 focus:border-oss-blue"
        />

        <div className="text-xs text-gray-500 font-medium px-1">Logo (optional)</div>
        <ImageUploadField
          currentIcon={value.icon}
          onUploaded={(url) => onChange({ ...value, icon: url })}
          onRemove={() => onChange({ ...value, icon: "" })}
          uploading={uploading}
        />

        <div className="flex gap-2 mt-1">
          <button
            onClick={onSave}
            disabled={saving || !value.title.trim() || !value.url.trim()}
            className="px-3 py-2 bg-oss-blue text-white rounded-lg text-sm
              hover:bg-oss-blue-dark transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Check size={14} />
          </button>
          <button
            onClick={onCancel}
            className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm
              hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function EditLinkForm({
  initial,
  groups,
  saving,
  onSave,
  onCancel,
}: {
  initial: LinkFormData;
  groups: Group[];
} & EditLinkFormProps) {
  const [form, setForm] = useState(initial);
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setForm({ ...form, icon: data.url });
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="p-3 bg-oss-blue/5 rounded-lg border border-oss-blue/20">
      <div className="flex flex-col gap-2">
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Link title"
          autoFocus
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-oss-blue/50 focus:border-oss-blue"
        />
        <input
          type="url"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          placeholder="https://example.com"
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-oss-blue/50 focus:border-oss-blue"
        />
        <select
          value={form.group_id}
          onChange={(e) => setForm({ ...form, group_id: Number(e.target.value) })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm
            focus:outline-none focus:ring-2 focus:ring-oss-blue/50 focus:border-oss-blue"
        >
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        <div className="text-xs text-gray-500 font-medium px-1">Logo</div>
        <ImageUploadField
          currentIcon={form.icon}
          onUploaded={(url) => setForm({ ...form, icon: url })}
          onRemove={() => setForm({ ...form, icon: "" })}
          uploading={uploading}
        />

        <div className="flex gap-2 mt-1">
          <button
            onClick={() => onSave(form)}
            disabled={saving || !form.title.trim() || !form.url.trim()}
            className="px-3 py-2 bg-oss-blue text-white rounded-lg text-sm
              hover:bg-oss-blue-dark transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Check size={14} />
          </button>
          <button
            onClick={onCancel}
            className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm
              hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
