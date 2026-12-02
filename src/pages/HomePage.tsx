import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import MenuHighlights from '../components/public/MenuHighlights';
import About from '../components/public/About';
import Reservation from '../components/public/Reservation';
import Footer from '../components/public/Footer';
import { useSettings } from '../hooks/useSettings';

export default function HomePage() {
  const { settings, row, loadError, reload } = useSettings();
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar brandName={settings.restaurant_name} />
      <main>
        <Hero brandName={settings.restaurant_name} />
        <MenuHighlights />
        <About />
        <Reservation
          settings={settings}
          settingsRow={row}
          settingsError={loadError}
          onRetrySettings={reload}
        />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
