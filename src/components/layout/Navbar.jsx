import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { primaryCta, primaryNavigation } from '../../data/navigation.js';
import { siteConfig } from '../../data/siteConfig.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { Button } from '../ui/Button.jsx';
import { CloseIcon, MenuIcon } from '../ui/Icons.jsx';
import './Navbar.css';

const BASE = import.meta.env.BASE_URL;
const INCUBATION_LOGO = `${BASE}media/DCKAP_incubation_logo.png`;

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
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  const isDesktop = useMediaQuery('(min-width: 1240px)');
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMorphOpen, setIsMorphOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsMorphOpen(false);
    setIsDrawerOpen(false);
  }

  const menuButtonRef = useRef(null);
  const morphButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const wasDrawerOpenRef = useRef(false);

  // Scroll-direction collapse/expand with hysteresis threshold (prevents flickering)
  useEffect(() => {
    let lastY = window.scrollY;
    let collapsed = lastY > 120;

    function handleScroll() {
      const y = window.scrollY;
      const delta = y - lastY;

      if (y <= 80) {
        if (collapsed) {
          collapsed = false;
          setIsScrolled(false);
          setIsMorphOpen(false);
        }
        lastY = y;
        return;
      }

      if (delta > 12 && y > 120) {
        if (!collapsed) {
          collapsed = true;
          setIsScrolled(true);
        }
        lastY = y;
      } else if (delta < -12) {
        if (collapsed) {
          collapsed = false;
          setIsScrolled(false);
          setIsMorphOpen(false);
        }
        lastY = y;
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  // Escape closes expanded desktop morph pill
  useEffect(() => {
    if (!isMorphOpen) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') {
        setIsMorphOpen(false);
        morphButtonRef.current?.focus();
      }
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isMorphOpen]);

  // Accessible mobile/tablet drawer: focus move/restore, Escape, Tab trap, scroll lock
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
      const returnTarget = isScrolled ? morphButtonRef.current : menuButtonRef.current;
      returnTarget?.focus();
    }

    return undefined;
  }, [isDrawerOpen, isScrolled]);

  function handleMorphToggle() {
    if (isDesktop) {
      setIsMorphOpen((prev) => !prev);
    } else {
      setIsDrawerOpen(true);
    }
  }

  return (
    <>
      {/* Full top navbar (morphs/collapses smoothly when scrollY > 80) */}
      <header className={`navbar ${isScrolled ? 'navbar--scrolled' : ''}`.trim()}>
        <div className="navbar__inner">
          <Link
            to="/"
            className="navbar__brand"
            aria-label={`${siteConfig.siteName} — Home`}
            tabIndex={isScrolled ? -1 : 0}
          >
            <img
              src={INCUBATION_LOGO}
              alt={siteConfig.siteName}
              width={261}
              height={111}
              className="navbar__dckap-logo"
            />
          </Link>

          <nav className="navbar__desktop" aria-label="Primary navigation">
            <div className="navbar__pill">
              <ul className="navbar__list">
                {primaryNavigation.map((item) => (
                  <li key={item.id}>
                    <NavLink
                      to={item.to}
                      tabIndex={isScrolled ? -1 : 0}
                      className={({ isActive }) =>
                        `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim()
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="navbar__right">
            {!isAdminRoute ? (
              <Button
                href={primaryCta.href}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                className="navbar__join-cta"
                tabIndex={isScrolled ? -1 : 0}
              >
                {primaryCta.label}
              </Button>
            ) : null}

            {siteConfig.gctWebsiteUrl ? (
              <a
                href={siteConfig.gctWebsiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="navbar__gct-slot"
                aria-label={`${siteConfig.institutionName} official website`}
                tabIndex={isScrolled ? -1 : 0}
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
              className="navbar__mobile-trigger"
              aria-label="Open navigation menu"
              aria-expanded={isDrawerOpen}
              aria-controls="mobile-nav-drawer"
              tabIndex={isScrolled ? -1 : 0}
              onClick={() => setIsDrawerOpen(true)}
            >
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Top-right floating collapsed dock: circular menu (expands LEFT) + stationary Request a Demo */}
      <div
        className={`navbar__dock ${isScrolled ? 'navbar__dock--visible' : ''}`.trim()}
        aria-hidden={!isScrolled}
      >
        <div
          className={`navbar__morph ${isMorphOpen ? 'navbar__morph--open' : ''}`.trim()}
          onMouseEnter={() => {
            if (isDesktop && canHover) setIsMorphOpen(true);
          }}
          onMouseLeave={() => {
            if (isDesktop && canHover) setIsMorphOpen(false);
          }}
        >
          <nav
            id="morph-nav-pill"
            className="navbar__expanded-pill"
            aria-label="Expanded navigation"
            aria-hidden={!isMorphOpen}
          >
            {primaryNavigation.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                tabIndex={isScrolled && isMorphOpen ? 0 : -1}
                className={({ isActive }) =>
                  `navbar__expanded-link ${isActive ? 'navbar__expanded-link--active' : ''}`.trim()
                }
                onClick={() => setIsMorphOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
            ref={morphButtonRef}
            type="button"
            className="navbar__morph-btn"
            aria-label={isMorphOpen ? 'Collapse navigation menu' : 'Expand navigation menu'}
            aria-expanded={isDesktop ? isMorphOpen : isDrawerOpen}
            aria-controls={isDesktop ? 'morph-nav-pill' : 'mobile-nav-drawer'}
            tabIndex={isScrolled ? 0 : -1}
            onClick={handleMorphToggle}
          >
            {isMorphOpen && isDesktop ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
          </button>
        </div>

        {!isAdminRoute ? (
          <Button
            href={primaryCta.href}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            className="navbar__dock-cta"
            tabIndex={isScrolled ? 0 : -1}
          >
            <span className="navbar__cta-label">
              {primaryCta.label}
            </span>
          </Button>
        ) : null}
      </div>

      {/* Accessible mobile/tablet drawer */}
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
              <img
                src={INCUBATION_LOGO}
                alt={siteConfig.siteName}
                width={261}
                height={111}
                className="navbar__drawer-logo"
              />
              <button
                ref={closeButtonRef}
                type="button"
                className="navbar__drawer-close"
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

            {!isAdminRoute ? (
              <div className="navbar__drawer-footer">
                <Button
                  href={primaryCta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  className="navbar__drawer-cta"
                  onClick={() => setIsDrawerOpen(false)}
                >
                  {primaryCta.label}
                </Button>
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </>
  );
}
