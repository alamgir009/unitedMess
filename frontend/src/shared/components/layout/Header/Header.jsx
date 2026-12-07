import { memo, Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { Menu as MenuIcon, User } from 'lucide-react';
import { cn } from '@/core/utils/helpers/string.helper';
import { useSelector, useDispatch } from 'react-redux';
import { logout, toggleAdminHistory } from '@/modules/auth/store/auth.slice';
import { Link } from 'react-router-dom';
import ThemeToggle from '@/shared/components/ui/ThemeToggle/ThemeToggle';
import NotificationBell from '@/modules/notification/components/NotificationBell/NotificationBell';

const Header = memo(({ onMenuClick }) => {
  const user = useSelector((state) => state.auth.user);
  const adminShowHistory = useSelector((state) => state.auth.adminShowHistory);
  const dispatch = useDispatch();

  return (
    <header
      className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-3 navbar-depth lg:shadow-none bg-[var(--sidebar-bg)] px-4 sm:px-6 lg:px-8 transition-colors duration-200"
    >
      {/* Mobile sidebar trigger */}
      <button
        type="button"
        className="inline-flex items-center justify-center w-11 h-11 rounded-xl text-foreground/60 hover:text-foreground hover:bg-muted/60 transition-colors duration-150 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={onMenuClick}
      >
        <span className="sr-only">Open sidebar</span>
        <MenuIcon className="w-5 h-5" aria-hidden="true" />
      </button>

      {/* Right-aligned actions */}
      <div className="flex items-center gap-x-1 ml-auto">
        {user?.role === 'admin' && (
          <button
            type="button"
            onClick={() => dispatch(toggleAdminHistory())}
            className="header-control inline-flex items-center gap-x-2 border-0 px-3 text-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
            role="switch"
            aria-checked={adminShowHistory}
            aria-label="All History"
          >
            <span className="hidden sm:inline text-sm font-medium select-none">
              All History
            </span>
            <span
              aria-hidden="true"
              className={cn(
                'inline-flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors duration-200 ease-in-out',
                adminShowHistory ? 'bg-primary' : 'bg-muted-foreground/30',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
                  adminShowHistory ? 'translate-x-4' : 'translate-x-0',
                )}
              />
            </span>
          </button>
        )}

        <div className="flex items-center gap-x-0.5">
          {/* Theme toggle */}
          <ThemeToggle />

          {/* Notifications */}
          <NotificationBell />

          {/* Vertical divider */}
          <div className="mx-2 h-5 w-px bg-border" aria-hidden="true" />

          {/* User menu */}
          <Menu as="div" className="relative">
            <Menu.Button className="header-control inline-flex items-center gap-x-3 border-0 pr-3 pl-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="sr-only">Open user menu</span>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold overflow-hidden flex-shrink-0">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={user?.name || 'User'}
                    className="w-full h-full object-cover"
                  />
                ) : user?.name ? (
                  user.name.charAt(0).toUpperCase()
                ) : (
                  <User className="h-5 w-5" />
                )}
              </div>
              <span className="hidden lg:block text-sm font-semibold leading-6 text-foreground truncate max-w-[120px]">
                {user?.name || 'User'}
              </span>
            </Menu.Button>

            <Transition
              as={Fragment}
              enter="transition ease-out duration-100"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute right-0 z-dropdown mt-1 w-48 origin-top-right rounded-xl bg-popover text-popover-foreground p-1 border border-[color:var(--popover-border)] shadow-elevation-3 focus:outline-none">
                <Menu.Item>
                  {({ active }) => (
                    <Link
                      to="/profile"
                      className={cn(
                        active ? 'bg-[var(--btn-ghost-hover-fill)]' : '',
                        'block px-3 py-2.5 text-sm leading-6 text-foreground transition-colors rounded-[var(--btn-radius-sm)]',
                      )}
                    >
                      Your Profile
                    </Link>
                  )}
                </Menu.Item>
                <Menu.Item>
                  {({ active }) => (
                    <Link
                      to="/"
                      onClick={async (e) => {
                        e.preventDefault();
                        await dispatch(logout());
                        window.location.href = '/';
                      }}
                      className={cn(
                        active ? 'bg-danger-bg' : '',
                        'block px-3 py-2.5 text-sm leading-6 text-danger transition-colors rounded-[var(--btn-radius-sm)]',
                      )}
                    >
                      Sign out
                    </Link>
                  )}
                </Menu.Item>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
export default Header;
