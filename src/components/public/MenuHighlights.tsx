import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import type { MenuItem } from '../../types/database';

const CATEGORY_IMAGES: Record<string, string> = {
  Starters:
    'https://images.unsplash.com/photo-1432139509613-5c4255815697?auto=format&fit=crop&w=1100&q=80',
  Mains:
    'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1100&q=80',
  Desserts:
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1100&q=80',
  Drinks:
    'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1100&q=80',
  Sides:
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1100&q=80',
};

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1100&q=80';

const FALLBACK_ITEMS: MenuItem[] = [
  {
    id: 'demo-1',
    name: 'Hokkaido Scallop Crudo',
    description:
      'Hand-dived scallop, pickled finger lime, smoked olive oil, sea purslane.',
    price: 28,
    category: 'Starters',
    is_featured: true,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    name: 'Aged Duck Breast',
    description:
      '21-day aged Liberty duck, charred plum jus, smoked beet, foraged greens.',
    price: 52,
    category: 'Mains',
    is_featured: true,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    name: 'Roasted Black Cod',
    description:
      'Miso-glazed black cod, charred leek dashi, koji butter, shiso oil.',
    price: 46,
    category: 'Mains',
    is_featured: true,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-4',
    name: 'Burnt Honey Tart',
    description:
      'Burnt honey custard, brown butter shortcrust, crème fraîche ice cream.',
    price: 18,
    category: 'Desserts',
    is_featured: true,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

function imageForCategory(category: string | null): string {
  if (!category) return FALLBACK_IMAGE;
  return CATEGORY_IMAGES[category] ?? FALLBACK_IMAGE;
}

export default function MenuHighlights() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase
      .from('menu_items')
      .select('*')
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (!mounted) return;
        setItems((data as MenuItem[] | null) ?? []);
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Sample dishes only in the unconfigured development preview; a live site with no
  // active featured menu items shows an empty state instead.
  const display =
    items.length > 0 ? items : import.meta.env.DEV && !isSupabaseConfigured ? FALLBACK_ITEMS : [];

  const grouped = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of display) {
      const key = item.category || 'Selections';
      const arr = map.get(key) ?? [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [display]);

  const heroItem = display[0];

  return (
    <section
      id="menu"
      className="relative bg-cream-50 py-24 md:py-32"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-cream-100/60 via-cream-50 to-cream-50 pointer-events-none" />
      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow justify-center text-gold-700">
            <span className="h-px w-8 bg-gold-500" />
            From the Kitchen
            <span className="h-px w-8 bg-gold-500" />
          </div>
          <h2 className="display mt-6 text-5xl text-ink-900 sm:text-6xl md:text-7xl">
            A menu that <span className="italic text-gold-600">tells a story</span>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-ink-400 md:text-lg">
            Sourced from coastal farms and small producers. The menu changes
            with the season — these are a few of
            our chef's current obsessions.
          </p>
        </div>

        {/* Featured hero item */}
        {heroItem && (
          <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="relative lg:col-span-7">
              <div className="absolute -inset-2 rounded-[28px] bg-gradient-to-br from-gold-200/40 to-burgundy-500/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-3xl shadow-panel">
                <img
                  src={imageForCategory(heroItem.category)}
                  alt={heroItem.name}
                  className="h-[420px] w-full object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-[520px]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/0 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                  <div className="text-[11px] uppercase tracking-[0.32em] text-gold-200">
                    Chef's Selection · {heroItem.category ?? 'Featured'}
                  </div>
                  <div className="mt-2 font-display text-4xl text-cream-50 md:text-5xl">
                    {heroItem.name}
                  </div>
                  {heroItem.description && (
                    <p className="mt-3 max-w-lg text-sm text-cream-100/85 md:text-base">
                      {heroItem.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-3xl border border-ink-900/8 bg-ink-950 p-8 text-cream-50 shadow-panel md:p-10 lg:col-span-5">
              <div>
                <div className="eyebrow text-gold-300">
                  <span className="h-px w-6 bg-gold-300" />
                  Tasting Menu
                </div>
                <h3 className="display mt-5 text-3xl md:text-4xl">
                  Seven courses, paired with stories
                </h3>
                <p className="mt-5 text-sm leading-relaxed text-cream-100/75 md:text-base">
                  An hour-by-hour journey through the season's best — finished
                  table-side, paired with natural wines or zero-proof pairings
                  from our cellar.
                </p>
              </div>
              <div className="mt-10 grid grid-cols-3 divide-x divide-cream-50/10 border-t border-cream-50/10 pt-6">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.28em] text-cream-100/60">Courses</div>
                  <div className="mt-1.5 font-display text-2xl text-gold-200">07</div>
                </div>
                <div className="pl-6">
                  <div className="text-[10px] uppercase tracking-[0.28em] text-cream-100/60">Duration</div>
                  <div className="mt-1.5 font-display text-2xl text-gold-200">2h</div>
                </div>
                <div className="pl-6">
                  <div className="text-[10px] uppercase tracking-[0.28em] text-cream-100/60">Per guest</div>
                  <div className="mt-1.5 font-display text-2xl text-gold-200">$165</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Grouped menu */}
        <div className="mt-20 grid grid-cols-1 gap-12 md:grid-cols-2">
          {grouped.map(([category, list]) => (
            <div key={category}>
              <div className="mb-6 flex items-baseline justify-between border-b border-ink-900/10 pb-4">
                <h3 className="font-display text-2xl text-ink-900">{category}</h3>
                <span className="text-[10px] uppercase tracking-[0.32em] text-ink-300">
                  {list.length} {list.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="space-y-7">
                {list.map((item) => (
                  <article
                    key={item.id}
                    className="group flex items-start gap-5"
                  >
                    <div className="hidden h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-ink-900/10 sm:block">
                      <img
                        src={imageForCategory(item.category)}
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="font-display text-xl text-ink-900">
                          {item.name}
                        </h4>
                        <span className="font-display text-lg text-gold-700">
                          ${Number(item.price).toFixed(0)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="mt-1.5 text-sm leading-relaxed text-ink-400">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>

        {!loading && display.length === 0 && (
          <p className="mt-2 text-center text-base leading-relaxed text-ink-400 md:text-lg">
            Our menu will be posted here soon.
          </p>
        )}

        {loading && items.length === 0 && (
          <div className="mt-12 text-center text-xs uppercase tracking-[0.28em] text-ink-300">
            Loading the kitchen…
          </div>
        )}
      </div>
    </section>
  );
}
