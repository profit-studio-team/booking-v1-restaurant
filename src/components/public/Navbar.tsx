import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  brandName: string;
}

const NAV_LINKS = [
  { label: 'Menu', href: '#menu' },
  { label: 'The House', href: '#about' },
  { label: 'Hours', href: '#hours' },
  { label: 'Reserve', href: '#reserve' },
];

export default function Navbar({ brandName }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-ink-950/85 backdrop-blur-xl border-b border-cream-50/5'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-300/40 bg-gradient-to-br from-gold-200/20 to-gold-500/10 transition-all duration-300 group-hover:border-gold-300/80">
            <span className="font-display text-lg italic text-gold-200">M</span>
          </div>
          <div className="leading-none">
            <div className="font-display text-xl tracking-tight text-cream-50">
              {brandName}
            </div>
            <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.32em] text-gold-300/80">
              Modern Dining
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group relative text-[13px] font-medium tracking-wide text-cream-100/85 transition-colors hover:text-cream-50"
            >
              {l.label}
              <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold-300 transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a href="#reserve" className="btn-gold hidden md:inline-flex">
            Reserve a Table
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-full border border-cream-50/15 md:hidden"
            aria-label="Toggle menu"
          >
            <span
              className={`h-px w-4 bg-cream-50 transition-transform duration-300 ${
                open ? 'translate-y-[3px] rotate-45' : ''
              }`}
            />
            <span
              className={`h-px w-4 bg-cream-50 transition-transform duration-300 ${
                open ? '-translate-y-[3px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-cream-50/5 bg-ink-950/95 backdrop-blur-xl transition-all duration-500 md:hidden ${
          open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="space-y-1 px-6 py-5">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-3 text-sm font-medium text-cream-100 transition-colors hover:bg-cream-50/5"
            >
              {l.label}
            </a>
          ))}
          <a
            href="#reserve"
            onClick={() => setOpen(false)}
            className="btn-gold mt-3 w-full"
          >
            Reserve a Table
          </a>
        </div>
      </div>
    </header>
  );
}
