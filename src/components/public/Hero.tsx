import { ArrowRight, Wine } from 'lucide-react';

interface Props {
  brandName: string;
}

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1800&q=80';
const DETAIL_IMAGE =
  'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&q=80';

export default function Hero({ brandName }: Props) {
  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-ink-950 text-cream-50">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src={HERO_IMAGE}
          alt="Candlelit dining room with linen table settings"
          className="h-full w-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/85 via-ink-950/55 to-ink-950" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/70 via-transparent to-transparent" />
      </div>

      {/* Glow */}
      <div className="pointer-events-none absolute -top-32 right-0 h-[480px] w-[480px] rounded-full bg-gold-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/4 h-[400px] w-[400px] rounded-full bg-burgundy-500/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-6 pb-16 pt-32 md:px-10 md:pb-24 lg:pt-40">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="eyebrow text-gold-200 animate-fade-in">
              <span className="h-px w-8 bg-gold-300" />
              Seasonal kitchen — San Francisco
            </div>
            <h1 className="display mt-6 text-[14vw] leading-[0.95] sm:text-7xl md:text-[5.5rem] lg:text-[7rem] xl:text-[8rem] animate-fade-up">
              An evening at
              <br />
              <span className="italic text-gold-200">{brandName}</span>
            </h1>
            <p
              className="mt-8 max-w-xl text-base leading-relaxed text-cream-100/80 md:text-lg animate-fade-up"
              style={{ animationDelay: '120ms' }}
            >
              A modern seasonal kitchen rooted in coastal craftsmanship. Tasting
              menus, low candlelight, and a wine list curated for slow,
              memorable evenings.
            </p>
            <div
              className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up"
              style={{ animationDelay: '220ms' }}
            >
              <a href="#reserve" className="btn-gold">
                Reserve your table
                <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#menu" className="btn-outline-light">
                Explore the menu
              </a>
            </div>

            <div
              className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-5 border-t border-cream-50/10 pt-8 animate-fade-up"
              style={{ animationDelay: '320ms' }}
            >
              <div className="flex items-center gap-2.5">
                <div className="flex">
                  <Wine className="h-3.5 w-3.5 text-gold-300" />
                </div>
                <span className="text-xs font-medium tracking-wide text-cream-100/80">
                  Tasting menu · By reservation
                </span>
              </div>
              <div className="hidden h-4 w-px bg-cream-50/15 sm:block" />
              <div className="text-xs tracking-wide text-cream-100/70">
                <span className="text-cream-50">Dinner</span> · Tues–Sun · 5:30 PM — 11:00 PM
              </div>
            </div>
          </div>

          {/* Floating dish detail card */}
          <div className="relative hidden lg:col-span-4 lg:block">
            <div
              className="ml-auto w-[360px] -rotate-2 overflow-hidden rounded-3xl border border-cream-50/15 bg-ink-900/40 p-3 shadow-panel backdrop-blur-md animate-scale-in"
              style={{ animationDelay: '420ms' }}
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
                <img
                  src={DETAIL_IMAGE}
                  alt="Chef finishing a plated dish with sauce"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="text-[10px] uppercase tracking-[0.28em] text-gold-200">
                    Tonight's Tasting
                  </div>
                  <div className="mt-1 font-display text-2xl text-cream-50">
                    Seven Course Journey
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between px-2 py-3 text-[12px] text-cream-100/80">
                <span>From our kitchen</span>
                <span className="text-gold-200">$165 / guest</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom marquee strip */}
      <div className="relative border-t border-cream-50/10 bg-ink-950/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-6 py-5 text-[11px] uppercase tracking-[0.28em] text-cream-100/60 md:px-10">
          <span>· Coastal Cuisine</span>
          <span>· Natural Wines</span>
          <span>· Open Kitchen</span>
          <span>· Private Dining</span>
          <span>· Seasonal Tasting</span>
        </div>
      </div>
    </section>
  );
}
