import { Outlet } from 'react-router';
import { Footer } from './Footer.jsx';
import { Navbar } from './Navbar.jsx';
import { SkipLink } from './SkipLink.jsx';
import './SiteLayout.css';

export function SiteLayout() {
  return (
    <div className="site-layout">
      <SkipLink />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="site-layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
