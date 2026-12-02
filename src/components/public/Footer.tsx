import { Instagram, Mail, MapPin, Phone, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { RestaurantSettings } from '../../types/database';

// Add a URL to show a link. Entries without a URL stay hidden.
const SOCIAL_LINKS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Instagram', href: '', icon: Instagram },
];
const LEGAL_LINKS: { label: string; href: string }[] = [
  { label: 'Privacy', href: '' },
  { label: 'Terms', href: '' },
];

interface Props {
  settings: RestaurantSettings;
}

export default function Footer({ settings }: Props) {
  const iconLinks = [
    ...SOCIAL_LINKS,
    {
      label: 'Email',
      href: settings.restaurant_email ? `mailto:${settings.restaurant_email}` : '',
      icon: Mail,
    },
  ].filter((link) => link.href);
  const legalLinks = LEGAL_LINKS.filter((link) => link.href);

  return (
    <footer className="relative overflow-hidden bg-ink-950 text-cream-100">
      <div className="pointer-events-none absolute inset-0 opacity-50">
        <div className="absolute -bottom-32 left-1/2 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 pb-12 pt-20 md:px-10 md:pt-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-300/40 bg-gradient-to-br from-gold-200/20 to-gold-500/10">
                <span className="font-display text-xl italic text-gold-200">M</span>
              </div>
              <div>
                <div className="font-display text-2xl tracking-tight text-cream-50">
                  {settings.restaurant_name}
                </div>
                <div className="mt-1 text-[9px] font-medium uppercase tracking-[0.32em] text-gold-300/80">
                  Modern Dining
                </div>
              </div>
            </Link>
            <p className="mt-7 max-w-md text-sm leading-relaxed text-cream-100/70">
              A modern seasonal kitchen rooted in coastal craftsmanship. Tasting
              menus, low candlelight, and a wine list curated for slow,
              memorable evenings.
            </p>
            {iconLinks.length > 0 && (
              <div className="mt-8 flex items-center gap-3">
                {iconLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/15 transition-all hover:border-gold-300/60 hover:bg-cream-50/5"
                    aria-label={label}
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <div className="text-[10px] uppercase tracking-[0.28em] text-gold-300">
              Visit
            </div>
            <ul className="mt-5 space-y-4 text-sm">
              {settings.restaurant_address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-200" />
                  <span className="text-cream-100/80">{settings.restaurant_address}</span>
                </li>
              )}
              {settings.restaurant_phone && (
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-200" />
                  <a
                    href={`tel:${settings.restaurant_phone}`}
                    className="text-cream-100/80 transition-colors hover:text-cream-50"
                  >
                    {settings.restaurant_phone}
                  </a>
                </li>
              )}
              {settings.restaurant_email && (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-200" />
                  <a
                    href={`mailto:${settings.restaurant_email}`}
                    className="text-cream-100/80 transition-colors hover:text-cream-50"
                  >
                    {settings.restaurant_email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <div className="text-[10px] uppercase tracking-[0.28em] text-gold-300">
              Notes for guests
            </div>
            <ul className="mt-5 space-y-3 text-sm text-cream-100/75">
              <li>· Smart casual dress code; no athletic wear.</li>
              <li>· Children 10+ welcome at our chef's counter.</li>
              <li>· Allergy & dietary requests accommodated with notice.</li>
              <li>· Private dining for parties of 12 by request.</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-cream-50/10 pt-8 text-[11px] uppercase tracking-[0.28em] text-cream-100/50 md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} {settings.restaurant_name}. All rights reserved.</span>
          <div className="flex items-center gap-6">
            {legalLinks.map(({ label, href }) => (
              <a key={label} href={href} className="transition-colors hover:text-cream-100">
                {label}
              </a>
            ))}
            <Link to="/admin/login" className="transition-colors hover:text-cream-100">
              Staff portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
