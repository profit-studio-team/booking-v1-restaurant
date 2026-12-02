import { Flame, Leaf, Wine } from 'lucide-react';

const INTERIOR_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80';
const CHEF_IMAGE =
  'https://images.unsplash.com/photo-1577106263724-2c8e03bfe9cf?auto=format&fit=crop&w=900&q=80';
const TABLE_IMAGE =
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80';

const PILLARS = [
  {
    icon: Leaf,
    title: 'Seasonal & local',
    body: 'Vegetables from Capay Valley, fish from the Bay, foraged herbs from the headlands.',
  },
  {
    icon: Flame,
    title: 'Open hearth',
    body: 'Wood-fired cooking on Japanese binchotan and California oak, finished by hand.',
  },
  {
    icon: Wine,
    title: 'Curated wine',
    body: 'A natural-leaning wine list, with thoughtful zero-proof pairings.',
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-ink-950 py-24 text-cream-50 md:py-32"
    >
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute -left-32 top-1/3 h-[400px] w-[400px] rounded-full bg-gold-500/10 blur-3xl" />
        <div className="absolute right-0 top-0 h-[300px] w-[300px] rounded-full bg-burgundy-500/15 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-20">
          {/* Image collage */}
          <div className="relative lg:col-span-6">
            <div className="relative h-[560px] w-full">
              <div className="absolute left-0 top-0 h-[68%] w-[68%] overflow-hidden rounded-3xl shadow-panel">
                <img
                  src={INTERIOR_IMAGE}
                  alt="Warmly lit dining room with leather banquettes"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="absolute bottom-0 right-0 h-[58%] w-[55%] overflow-hidden rounded-3xl border-4 border-ink-950 shadow-panel">
                <img
                  src={CHEF_IMAGE}
                  alt="Chef plating a course with tweezers"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="absolute right-4 top-4 hidden h-[34%] w-[34%] overflow-hidden rounded-2xl border-4 border-ink-950 shadow-panel sm:block">
                <img
                  src={TABLE_IMAGE}
                  alt="Table set with linen and stemware"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="absolute -bottom-4 left-6 rounded-2xl border border-cream-50/15 bg-ink-900/85 px-5 py-4 backdrop-blur-md">
                <div className="text-[10px] uppercase tracking-[0.28em] text-gold-300">
                  Candlelit dining
                </div>
                <div className="mt-1 font-display text-2xl text-cream-50">
                  By reservation
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="eyebrow text-gold-200">
              <span className="h-px w-8 bg-gold-300" />
              The House
            </div>
            <h2 className="display mt-6 text-5xl text-cream-50 sm:text-6xl md:text-[5rem]">
              Hospitality that <span className="italic text-gold-200">lingers</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-cream-100/80 md:text-lg">
              Maison Noir is a candlelit thirty-four-seat dining room tucked
              into a converted Victorian on Larkin Street. Our kitchen team
              cooks with quiet intention — letting fire, time, and
              proximity to producers do most of the work.
            </p>

            <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {PILLARS.map((p) => (
                <div
                  key={p.title}
                  className="rounded-2xl border border-cream-50/10 bg-ink-900/40 p-5 backdrop-blur-sm transition-all duration-300 hover:border-gold-300/40 hover:bg-ink-900/70"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-gold-200/20 to-gold-500/10 ring-1 ring-gold-300/30">
                    <p.icon className="h-5 w-5 text-gold-200" />
                  </div>
                  <div className="mt-4 text-sm font-medium text-cream-50">
                    {p.title}
                  </div>
                  <div className="mt-1.5 text-xs leading-relaxed text-cream-100/70">
                    {p.body}
                  </div>
                </div>
              ))}
            </div>

            <div
              id="hours"
              className="mt-10 rounded-2xl border border-cream-50/10 bg-gradient-to-br from-ink-900/80 to-ink-800/40 p-6 md:p-8"
            >
              <div className="flex items-baseline justify-between">
                <div className="text-[10px] uppercase tracking-[0.28em] text-gold-300">
                  Service Hours
                </div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-cream-100/50">
                  Pacific Time
                </div>
              </div>
              <div className="mt-5 space-y-2.5 text-sm">
                <Row label="Tuesday — Thursday" value="5:30 PM — 10:00 PM" />
                <Row label="Friday — Saturday" value="5:30 PM — 11:00 PM" />
                <Row label="Sunday" value="5:00 PM — 9:30 PM" />
                <Row label="Monday" value="Closed" muted />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-cream-50/5 pb-2.5 last:border-0">
      <span className="text-cream-100/75">{label}</span>
      <span className={muted ? 'text-cream-100/40' : 'font-medium text-cream-50'}>
        {value}
      </span>
    </div>
  );
}
