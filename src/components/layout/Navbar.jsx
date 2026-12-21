import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { primaryCta, primaryNavigation } from '../../data/navigation.js';
import { siteConfig } from '../../data/siteConfig.js';
import { Button } from '../ui/Button.jsx';
import { ChevronDownIcon, CloseIcon, MenuIcon } from '../ui/Icons.jsx';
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
  const [openGroupId, setOpenGroupId] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Close menus automatically when route changes (no cascading effect)
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setOpenGroupId(null);
    setIsDrawerOpen(false);
  }

  const navRef = useRef(null);
  const menuButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const groupButtonRefs = useRef({});
  const wasDrawerOpenRef = useRef(false);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    if (!openGroupId) return undefined;

    function handlePointerDown(event) {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenGroupId(null);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        const trigger = groupButtonRefs.current[openGroupId];
        setOpenGroupId(null);
        trigger?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openGroupId]);

  // Accessible mobile drawer: scroll lock, focus move/restore, Escape, and Tab trap
  useEffect(() => {
    if (isDrawerOpen) {
      wasDrawerOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      // Move focus into the drawer once rendered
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

  function isGroupActive(group) {
    return group.items.some((item) => item.to === pathname);
  }

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to="/"
          className="navbar__brand"
          aria-label={`${siteConfig.siteName} — Home`}
        >
          <span className="navbar__logo-slot navbar__logo-slot--accent">
            DCKAP
          </span>
          <span className="navbar__logo-divider" aria-hidden="true" />
          <span className="navbar__logo-slot">
            {siteConfig.institutionShort}
          </span>
        </Link>

        <nav
          ref={navRef}
          className="navbar__desktop"
          aria-label="Primary navigation"
        >
          <ul className="navbar__list">
            {primaryNavigation.map((entry) => {
              if (entry.type === 'link') {
                return (
                  <li key={entry.id} className="navbar__item">
                    <NavLink
                      to={entry.to}
                      end={entry.to === '/'}
                      className={({ isActive }) =>
                        `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()
                      }
                    >
                      {entry.label}
                    </NavLink>
                  </li>
                );
              }

              const isOpen = openGroupId === entry.id;
              const active = isGroupActive(entry);
              const menuId = `nav-group-${entry.id}`;

              return (
                <li key={entry.id} className="navbar__item">
                  <button
                    ref={(el) => {
                      groupButtonRefs.current[entry.id] = el;
                    }}
                    type="button"
                    className={`navbar__group-btn ${active ? 'navbar__group-btn--active' : ''}`.trim()}
                    aria-expanded={isOpen}
                    aria-controls={menuId}
                    onClick={() => setOpenGroupId(isOpen ? null : entry.id)}
                  >
                    <span>{entry.label}</span>
                    <ChevronDownIcon className="navbar__chevron" size={16} />
                  </button>

                  {isOpen ? (
                    <ul id={menuId} className="navbar__dropdown">
                      {entry.items.map((item) => (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            className={({ isActive }) =>
                              `navbar__dropdown-link ${isActive ? 'navbar__dropdown-link--active' : ''}`.trim()
                            }
                            onClick={() => setOpenGroupId(null)}
                          >
                            <span className="navbar__dropdown-title">
                              {item.label}
                            </span>
                            <span className="navbar__dropdown-desc">
                              {item.description}
                            </span>
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </nav>

        <Button to={primaryCta.to} variant="primary" size="sm" className="navbar__cta">
          {primaryCta.label}
        </Button>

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
              <span className="navbar__drawer-title">
                {siteConfig.shortName}
              </span>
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
              {primaryNavigation.map((entry) => {
                if (entry.type === 'link') {
                  return (
                    <div key={entry.id}>
                      <NavLink
                        to={entry.to}
                        end={entry.to === '/'}
                        className={({ isActive }) =>
                          `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`.trim()
                        }
                        onClick={() => setIsDrawerOpen(false)}
                      >
                        {entry.label}
                      </NavLink>
                    </div>
                  );
                }

                return (
                  <div key={entry.id}>
                    <p className="navbar__drawer-group-label">{entry.label}</p>
                    <ul className="navbar__drawer-list">
                      {entry.items.map((item) => (
                        <li key={item.to}>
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
                  </div>
                );
              })}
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
