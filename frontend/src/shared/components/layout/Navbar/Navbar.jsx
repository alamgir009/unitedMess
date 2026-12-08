import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeToggle from '@/shared/components/ui/ThemeToggle/ThemeToggle';
import { cn } from '@/core/utils/helpers/string.helper';
import { Button } from '@/shared/components/ui';
import useBodyScrollLock from '@/shared/hooks/useBodyScrollLock';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Food Gallery', href: '/food-gallery' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef(null);
  const hamburgerRef = useRef(null);

  useBodyScrollLock(mobileOpen);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        hamburgerRef.current?.focus();
      }
    };

    const handleClickOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(e.target)
      ) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-50 transition-colors duration-200',
        scrolled || mobileOpen
          ? 'bg-card border-b border-border shadow-xs'
          : 'bg-background border-b border-transparent'
      )}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-1.5 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
            aria-label="UnitedMess home"
          >
            <img
              src="/assets/icons/resize_logo.png"
              alt=""
              className="w-8 h-8 object-contain shrink-0"
            />
            <span className="font-bold text-base tracking-tight text-foreground">
              United<span className="text-[var(--brand)]">Mess</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  'px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  location.pathname === link.href
                    ? 'text-tint-text bg-tint font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle appearance="navbar" />

            <div className="hidden md:flex items-center gap-2.5">
              <Button variant="outline" size="md" asChild>
                <Link to="/login">Sign in</Link>
              </Button>
              <Button size="md" asChild>
                <Link to="/register">Get Started</Link>
              </Button>
            </div>

            <Button
              ref={hamburgerRef}
              type="button"
              variant="ghost"
              size="md"
              iconOnly
              className="md:hidden text-muted-foreground hover:text-foreground touch-target"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label="Toggle menu"
            >
              {mobileOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </Button>
          </div>
        </div>

        {mobileOpen && (
          <div ref={menuRef} className="md:hidden pb-4 space-y-1">
            <div className="pt-1 pb-2 space-y-0.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={cn(
                    'flex items-center min-h-[48px] px-4 rounded-lg text-[15px] font-medium transition-colors',
                    location.pathname === link.href
                      ? 'text-tint-text bg-tint font-semibold'
                      : 'text-foreground hover:bg-muted'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="h-px bg-border my-2" />

            <div className="space-y-2 px-1 pt-1">
              <Button variant="outline" size="md" fullWidth asChild>
                <Link to="/login">Sign in</Link>
              </Button>
              <Button size="md" fullWidth asChild>
                <Link to="/register">Get Started</Link>
              </Button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

Navbar.displayName = 'Navbar';
export default Navbar;
