import { useEffect, useMemo, useState } from 'react';
import {
  ChefHat,
  Pencil,
  Plus,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type { MenuItem } from '../../../types/database';
import PageHeader from '../PageHeader';
import Modal from '../Modal';

interface MenuForm {
  name: string;
  description: string;
  price: number;
  category: string;
  is_featured: boolean;
  is_active: boolean;
}

const EMPTY: MenuForm = {
  name: '',
  description: '',
  price: 0,
  category: 'Mains',
  is_featured: false,
  is_active: true,
};

const SUGGESTED_CATEGORIES = ['Starters', 'Mains', 'Desserts', 'Drinks', 'Sides'];

export default function MenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<MenuForm>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'featured' | 'inactive'>('all');

  const load = () => {
    setLoading(true);
    supabase
      .from('menu_items')
      .select('*')
      .order('category', { ascending: true })
      .order('name', { ascending: true })
      .then(({ data }) => {
        setItems((data as MenuItem[] | null) ?? []);
        setLoading(false);
      });
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    if (filter === 'featured') return items.filter((i) => i.is_featured && i.is_active);
    if (filter === 'inactive') return items.filter((i) => !i.is_active);
    return items;
  }, [items, filter]);

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const i of filtered) {
      const k = i.category || 'Selections';
      const arr = map.get(k) ?? [];
      arr.push(i);
      map.set(k, arr);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const openCreate = () => {
    setForm(EMPTY);
    setEditing(null);
    setCreating(true);
    setError(null);
  };
  const openEdit = (i: MenuItem) => {
    setForm({
      name: i.name,
      description: i.description ?? '',
      price: Number(i.price),
      category: i.category ?? '',
      is_featured: i.is_featured,
      is_active: i.is_active,
    });
    setEditing(i);
    setCreating(false);
    setError(null);
  };
  const close = () => {
    setEditing(null);
    setCreating(false);
  };

  async function save() {
    setSubmitting(true);
    setError(null);
    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      category: form.category.trim() || null,
      is_featured: form.is_featured,
      is_active: form.is_active,
    };
    if (!payload.name) {
      setError('Please add a name.');
      setSubmitting(false);
      return;
    }
    let err = null;
    if (editing) {
      const { error } = await supabase
        .from('menu_items')
        .update(payload)
        .eq('id', editing.id);
      err = error;
    } else {
      const { error } = await supabase.from('menu_items').insert(payload);
      err = error;
    }
    setSubmitting(false);
    if (err) {
      setError(err.message);
      return;
    }
    close();
    load();
  }

  async function toggle(i: MenuItem, key: 'is_active' | 'is_featured') {
    setItems((rows) =>
      rows.map((r) => (r.id === i.id ? { ...r, [key]: !i[key] } : r))
    );
    await supabase.from('menu_items').update({ [key]: !i[key] }).eq('id', i.id);
  }

  return (
    <div>
      <PageHeader
        eyebrow="The kitchen"
        title="Menu Items"
        subtitle="Curate the seasonal menu shown on the public website."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New menu item
          </button>
        }
      />

      <div className="mb-6 inline-flex items-center gap-1 rounded-full border border-ink-900/8 bg-cream-50 p-1.5">
        {(['all', 'featured', 'inactive'] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-2 text-xs font-medium tracking-wide transition-all ${
              filter === f
                ? 'bg-ink-900 text-cream-50 shadow-soft'
                : 'text-ink-500 hover:bg-ink-900/5'
            }`}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="rounded-2xl border border-ink-900/8 bg-cream-50 px-6 py-16 text-center text-sm text-ink-400 shadow-soft">
          Loading menu…
        </div>
      ) : grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 px-6 py-16 text-center shadow-soft">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-700">
            <ChefHat className="h-5 w-5" />
          </div>
          <h3 className="mt-5 font-display text-2xl text-ink-900">
            No items in this view
          </h3>
          <p className="mt-2 text-sm text-ink-400">
            Add a new dish or change the filter above.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map(([cat, list]) => (
            <section
              key={cat}
              className="overflow-hidden rounded-2xl border border-ink-900/8 bg-cream-50 shadow-soft"
            >
              <div className="flex items-center justify-between border-b border-ink-900/8 px-6 py-4">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                    Category
                  </div>
                  <h3 className="font-display text-2xl text-ink-900">{cat}</h3>
                </div>
                <span className="text-xs text-ink-400">{list.length} items</span>
              </div>
              <ul className="divide-y divide-ink-900/8">
                {list.map((i) => (
                  <li
                    key={i.id}
                    className="flex flex-wrap items-center gap-4 px-6 py-4 transition-colors hover:bg-cream-100/40"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-ink-900">{i.name}</span>
                        {i.is_featured && (
                          <span className="badge bg-gold-100 text-gold-700 ring-1 ring-gold-300/40">
                            <Sparkles className="h-3 w-3" />
                            Featured
                          </span>
                        )}
                        {!i.is_active && (
                          <span className="badge bg-ink-900/8 text-ink-500">
                            Hidden
                          </span>
                        )}
                      </div>
                      {i.description && (
                        <p className="mt-1 text-sm text-ink-400">
                          {i.description}
                        </p>
                      )}
                    </div>
                    <div className="font-display text-xl text-gold-700">
                      ${Number(i.price).toFixed(0)}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggle(i, 'is_featured')}
                        className={`badge transition-colors ${
                          i.is_featured
                            ? 'bg-gold-100 text-gold-700'
                            : 'bg-ink-900/5 text-ink-500 hover:bg-ink-900/10'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" />
                        {i.is_featured ? 'Featured' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggle(i, 'is_active')}
                        className={`badge transition-colors ${
                          i.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-ink-900/8 text-ink-500'
                        }`}
                      >
                        {i.is_active ? (
                          <ToggleRight className="h-3 w-3" />
                        ) : (
                          <ToggleLeft className="h-3 w-3" />
                        )}
                        {i.is_active ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(i)}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-ink-900/5"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={creating || editing !== null}
        onClose={close}
        title={editing ? `Edit ${editing.name}` : 'Add a menu item'}
        description={
          editing
            ? 'Update this dish. Featured active items appear on the public website.'
            : 'Create a new menu item. Mark it featured to highlight it on the public site.'
        }
        size="lg"
        footer={
          <>
            <button type="button" onClick={close} className="btn-ghost">
              Cancel
            </button>
            <button
              type="button"
              onClick={save}
              disabled={submitting}
              className="btn-primary disabled:opacity-50"
            >
              {submitting ? 'Saving…' : editing ? 'Save changes' : 'Create item'}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <label className="label">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="field"
              placeholder="Hokkaido Scallop Crudo"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="field"
              placeholder="Hand-dived scallop, pickled finger lime, smoked olive oil…"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Price (USD)</label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: Number(e.target.value) }))
                }
                className="field"
              />
            </div>
            <div>
              <label className="label">Category</label>
              <input
                type="text"
                list="menu-categories"
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value }))
                }
                className="field"
                placeholder="Mains"
              />
              <datalist id="menu-categories">
                {SUGGESTED_CATEGORIES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center justify-between rounded-xl border border-ink-900/10 bg-cream-100/50 px-4 py-3">
              <div>
                <div className="text-sm font-medium text-ink-900">Featured</div>
                <div className="text-xs text-ink-400">Highlight on public site.</div>
              </div>
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_featured: e.target.checked }))
                }
                className="h-5 w-5 accent-ink-900"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-ink-900/10 bg-cream-100/50 px-4 py-3">
              <div>
                <div className="text-sm font-medium text-ink-900">Active</div>
                <div className="text-xs text-ink-400">Visible publicly when on.</div>
              </div>
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_active: e.target.checked }))
                }
                className="h-5 w-5 accent-ink-900"
              />
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-burgundy-500/30 bg-burgundy-500/5 px-4 py-3 text-sm text-burgundy-700">
              {error}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
