import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { primaryCta, primaryNavigation } from '../../data/navigation.js';
import { siteConfig } from '../../data/siteConfig.js';
import { Button } from '../ui/Button.jsx';
import { CloseIcon, MenuIcon } from '../ui/Icons.jsx';
import './Navbar.css';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function Navbar() {
  const { pathname } = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Close mobile/tablet drawer automatically on route change without cascading effects
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsDrawerOpen(false);
  }

  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const wasDrawerOpenRef = useRef(false);

  // Accessible mobile/tablet drawer: focus move/restore, Escape, Tab trap, body scroll lock
  useEffect(() => {
    if (isDrawerOpen) {
      wasDrawerOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const rafId = window.requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });

      function handleKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          setIsDrawerOpen(false);
          return;
        }

        if (event.key === 'Tab' && drawerRef.current) {
          const focusables = drawerRef.current.querySelectorAll(FOCUSABLE_SELECTOR);
          if (focusables.length === 0) return;

          const first = focusables[0];
          const last = focusables[focusables.length - 1];

          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }

      document.addEventListener('keydown', handleKeyDown);

      return () => {
        window.cancelAnimationFrame(rafId);
        document.body.style.overflow = previousOverflow;
        document.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasDrawerOpenRef.current) {
      wasDrawerOpenRef.current = false;
      menuButtonRef.current?.focus();
    }

    return undefined;
  }, [isDrawerOpen]);

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link
          to="/about"
          className="navbar__brand"
          aria-label={`${siteConfig.siteName} — Main Page`}
        >
          <img
            src={siteConfig.logos.dckap.src}
            alt={siteConfig.logos.dckap.alt}
            width={siteConfig.logos.dckap.width}
            height={siteConfig.logos.dckap.height}
            className="navbar__dckap-logo"
          />
          <span className="navbar__brand-divider" aria-hidden="true" />
          <span className="navbar__brand-label">
            {siteConfig.brandSubtitle}
          </span>
        </Link>

        <nav className="navbar__desktop" aria-label="Primary navigation">
          <div className="navbar__pill">
            <ul className="navbar__list">
              {primaryNavigation.map((item) => (
                <li key={item.id}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <Button
              to={primaryCta.to}
              variant="primary"
              className="navbar__join-cta"
            >
              {primaryCta.label}
            </Button>
          </div>
        </nav>

        <div className="navbar__right">
          {siteConfig.gctWebsiteUrl ? (
            <a
              href={siteConfig.gctWebsiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__gct-slot"
              aria-label={`${siteConfig.institutionName} official website`}
            >
              <img
                src={siteConfig.logos.gct.src}
                alt={siteConfig.logos.gct.alt}
                width={siteConfig.logos.gct.width}
                height={siteConfig.logos.gct.height}
                className="navbar__gct-logo"
              />
            </a>
          ) : (
            <span className="navbar__gct-slot">
              <img
                src={siteConfig.logos.gct.src}
                alt={siteConfig.logos.gct.alt}
                width={siteConfig.logos.gct.width}
                height={siteConfig.logos.gct.height}
                className="navbar__gct-logo"
              />
            </span>
          )}

          <button
            ref={menuButtonRef}
            type="button"
            className="navbar__toggle"
            aria-label="Open navigation menu"
            aria-expanded={isDrawerOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setIsDrawerOpen(true)}
          >
            <MenuIcon size={24} />
          </button>
        </div>
      </div>

      {isDrawerOpen ? (
        <>
          <div
            className="navbar__backdrop"
            aria-hidden="true"
            onClick={() => setIsDrawerOpen(false)}
          />
          <div
            ref={drawerRef}
            id="mobile-nav-drawer"
            className="navbar__drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div className="navbar__drawer-header">
              <div className="navbar__drawer-brand">
                <img
                  src={siteConfig.logos.dckap.src}
                  alt={siteConfig.logos.dckap.alt}
                  width={siteConfig.logos.dckap.width}
                  height={siteConfig.logos.dckap.height}
                  className="navbar__drawer-logo"
                />
                <span className="navbar__brand-label">
                  {siteConfig.brandSubtitle}
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                className="navbar__toggle"
                aria-label="Close navigation menu"
                onClick={() => setIsDrawerOpen(false)}
              >
                <CloseIcon size={24} />
              </button>
            </div>

            <nav className="navbar__drawer-body" aria-label="Mobile navigation">
              <ul className="navbar__drawer-list">
                {primaryNavigation.map((item) => (
                  <li key={item.id}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) =>
                        `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`.trim()
                      }
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="navbar__drawer-footer">
              <Button
                to={primaryCta.to}
                variant="primary"
                className="navbar__drawer-cta"
                onClick={() => setIsDrawerOpen(false)}
              >
                {primaryCta.label}
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}
