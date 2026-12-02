import { useEffect, useState } from 'react';
import { Pencil, Plus, ToggleLeft, ToggleRight, Users } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type { RestaurantTable } from '../../../types/database';
import PageHeader from '../PageHeader';
import Modal from '../Modal';

interface TableForm {
  table_name: string;
  capacity: number;
  area: string;
  is_active: boolean;
}

const EMPTY: TableForm = {
  table_name: '',
  capacity: 2,
  area: '',
  is_active: true,
};

export default function TablesPage() {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<RestaurantTable | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<TableForm>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    supabase
      .from('restaurant_tables')
      .select('*')
      .order('table_name', { ascending: true })
      .then(({ data }) => {
        setTables((data as RestaurantTable[] | null) ?? []);
        setLoading(false);
      });
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(EMPTY);
    setEditing(null);
    setCreating(true);
    setError(null);
  };

  const openEdit = (t: RestaurantTable) => {
    setForm({
      table_name: t.table_name,
      capacity: t.capacity,
      area: t.area ?? '',
      is_active: t.is_active,
    });
    setEditing(t);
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
      table_name: form.table_name.trim(),
      capacity: Number(form.capacity),
      area: form.area.trim() || null,
      is_active: form.is_active,
    };
    if (!payload.table_name || payload.capacity < 1) {
      setError('Please provide a table name and a capacity of 1 or more.');
      setSubmitting(false);
      return;
    }
    let err = null;
    if (editing) {
      const { error } = await supabase
        .from('restaurant_tables')
        .update(payload)
        .eq('id', editing.id);
      err = error;
    } else {
      const { error } = await supabase.from('restaurant_tables').insert(payload);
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

  async function toggleActive(t: RestaurantTable) {
    setTables((rows) =>
      rows.map((r) => (r.id === t.id ? { ...r, is_active: !t.is_active } : r))
    );
    await supabase
      .from('restaurant_tables')
      .update({ is_active: !t.is_active })
      .eq('id', t.id);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Floor plan"
        title="Restaurant Tables"
        subtitle="Add, edit, and toggle the tables that drive availability on the public website."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" />
            New table
          </button>
        }
      />

      {loading ? (
        <div className="rounded-2xl border border-ink-900/8 bg-cream-50 px-6 py-16 text-center text-sm text-ink-400 shadow-soft">
          Loading tables…
        </div>
      ) : tables.length === 0 ? (
        <EmptyState onAdd={openCreate} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((t) => (
            <article
              key={t.id}
              className={`group relative overflow-hidden rounded-2xl border p-6 shadow-soft transition-all ${
                t.is_active
                  ? 'border-ink-900/8 bg-cream-50 hover:shadow-card'
                  : 'border-ink-900/8 bg-cream-100/60'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                    {t.area || 'Main floor'}
                  </div>
                  <div className="mt-1 font-display text-3xl text-ink-900">
                    {t.table_name}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(t)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                    t.is_active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-ink-900/8 text-ink-500'
                  }`}
                  title={t.is_active ? 'Deactivate' : 'Activate'}
                >
                  {t.is_active ? (
                    <ToggleRight className="h-3.5 w-3.5" />
                  ) : (
                    <ToggleLeft className="h-3.5 w-3.5" />
                  )}
                  {t.is_active ? 'Active' : 'Inactive'}
                </button>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-900 text-cream-50">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.28em] text-ink-400">
                    Capacity
                  </div>
                  <div className="font-display text-2xl text-ink-900">
                    {t.capacity}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-ink-900/8 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(t)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-700 transition-colors hover:text-ink-900"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit table
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={creating || editing !== null}
        onClose={close}
        title={editing ? `Edit ${editing.table_name}` : 'Add a new table'}
        description={
          editing
            ? 'Update the table details below. Changes affect availability immediately.'
            : 'Set up a new table. Active tables will appear in public reservation availability.'
        }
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
              {submitting ? 'Saving…' : editing ? 'Save changes' : 'Create table'}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Table name</label>
              <input
                type="text"
                value={form.table_name}
                onChange={(e) => setForm((f) => ({ ...f, table_name: e.target.value }))}
                className="field"
                placeholder="e.g. Banquette 4"
              />
            </div>
            <div>
              <label className="label">Capacity</label>
              <input
                type="number"
                min={1}
                max={30}
                value={form.capacity}
                onChange={(e) =>
                  setForm((f) => ({ ...f, capacity: Number(e.target.value) }))
                }
                className="field"
              />
            </div>
            <div>
              <label className="label">Area</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                className="field"
                placeholder="Main floor, Terrace, Chef's counter"
              />
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-ink-900/10 bg-cream-100/50 px-4 py-3">
            <div>
              <div className="text-sm font-medium text-ink-900">Active</div>
              <div className="text-xs text-ink-400">
                Inactive tables stay visible here but never appear in public availability.
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="h-5 w-5 accent-ink-900"
            />
          </label>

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

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 px-6 py-16 text-center shadow-soft">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold-100 text-gold-700">
        <Users className="h-5 w-5" />
      </div>
      <h3 className="mt-5 font-display text-2xl text-ink-900">
        No tables yet
      </h3>
      <p className="mt-2 text-sm text-ink-400">
        Add tables to start accepting reservations.
      </p>
      <button type="button" onClick={onAdd} className="btn-primary mt-6">
        <Plus className="h-4 w-4" />
        Add your first table
      </button>
    </div>
  );
}
