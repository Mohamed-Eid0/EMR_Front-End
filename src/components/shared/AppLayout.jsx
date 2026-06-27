import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import './AppLayout.css';

export default function AppLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // The drawer closes via onLinkClick when the user picks a nav item, and via
  // the overlay click. No need for a route-change effect.

  // Lock body scroll when the drawer is open.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mobileOpen]);

  return (
    <div className={`app-container ${mobileOpen ? 'is-drawer-open' : ''}`}>
      <Sidebar onLinkClick={() => setMobileOpen(false)} />
      {mobileOpen && (
        <div className="app-drawer-overlay" onClick={() => setMobileOpen(false)} />
      )}
      <div className="app-main">
        <Header onToggleSidebar={() => setMobileOpen((v) => !v)} sidebarOpen={mobileOpen} />
        <main className="app-page">
          <div className="app-page-inner fade-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
