import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Users,
  Bell,
  Settings,
  UserCircle,
  LogOut,
  X,
  ReceiptIndianRupee,
  CalendarDays,
  BarChart3,
} from 'lucide-react';
import { IoFastFoodOutline } from 'react-icons/io5';
import { cn } from '@/core/utils/helpers/string.helper';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '@/modules/auth/store/auth.slice';
import useBodyScrollLock from '@/shared/hooks/useBodyScrollLock';
import Button from '@/shared/components/ui/Button/Button';
import { prefetchAnalytics } from '@/modules/analytics/utils/preload';

const Sidebar = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useBodyScrollLock(isOpen);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ...(user?.role === 'admin' ? [{ name: 'Analytics', href: '/admin/analytics', icon: BarChart3 }] : []),
    { name: 'Meals', href: '/meals', icon: IoFastFoodOutline },
    { name: 'Markets', href: '/markets', icon: ShoppingBag },
    { name: 'Payments', href: '/payments', icon: CreditCard },
    { name: 'Members', href: '/members', icon: Users },
    { name: 'Notifications', href: '/notifications', icon: Bell },
    { name: 'Events', href: '/events', icon: CalendarDays },
  ];

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    cn(
      'group relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] text-sm rounded-[var(--sidebar-item-radius)] border transition-colors duration-150',
      isActive
        ? 'bg-[var(--sidebar-active-bg)] border-[var(--sidebar-active-border)] text-[color:var(--sidebar-active-text)] [box-shadow:var(--sidebar-active-shadow)] font-semibold'
        : 'border-transparent text-muted-foreground hover:bg-[var(--sidebar-hover-bg)] hover:text-foreground font-medium',
    );

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-[45] bg-black/50 transition-opacity lg:hidden', /* z-[45]: above Header z-40 on mobile */
          isOpen ? 'opacity-100 ease-out duration-[var(--duration-slow)]' : 'opacity-0 ease-in duration-[var(--duration-base)] pointer-events-none',
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 w-64 border-r border-[color:var(--sidebar-border)] bg-[var(--sidebar-bg)] text-foreground max-lg:[box-shadow:var(--elevation-4)]',
          'z-50 transition-all duration-[var(--duration-slow)] transform lg:translate-x-0 lg:static lg:inset-auto lg:flex lg:flex-col lg:z-auto lg:transition-none',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Main navigation"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[color:var(--sidebar-border)] px-6">
            <div className="flex items-center gap-1.5">
              <img
                src="/assets/icons/resize_logo.png"
                alt="UnitedMess"
                className="w-8 h-8 object-contain shrink-0"
              />
              <span className="font-bold text-base tracking-tight text-foreground">
                United<span className="text-[var(--brand)]">Mess</span>
              </span>
            </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            iconOnly
            className="lg:hidden text-muted-foreground hover:text-foreground touch-target"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1 overscroll-contain" aria-label="Sidebar">
          {navigation.map((item) => (
            <NavLink
              onPointerEnter={item.href === '/admin/analytics' ? prefetchAnalytics : undefined}
              onFocus={item.href === '/admin/analytics' ? prefetchAnalytics : undefined}
              key={item.name}
              to={item.href}
              className={linkClass}
              aria-label={item.name}
            >
              <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mx-4 border-t border-[color:var(--sidebar-border)]" role="separator" />
        <div className="px-4 py-4 space-y-1">
          {user?.role === 'admin' && (
            <>
              <NavLink to="/unresolved-bills" className={linkClass} aria-label="Unresolved Bills">
                <ReceiptIndianRupee className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">Unresolved Bills</span>
              </NavLink>
              <NavLink to="/settings" className={linkClass} aria-label="System Settings">
                <Settings className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="truncate">System Settings</span>
              </NavLink>
            </>
          )}
          <NavLink to="/profile" className={linkClass} aria-label="Profile">
            <UserCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">Profile</span>
          </NavLink>
          <Button
            type="button"
            variant="ghost"
            fullWidth
            onClick={handleLogout}
            className="justify-start px-3 min-h-[44px] text-sm font-medium text-danger-text hover:bg-danger-bg hover:text-danger-text [&>span]:gap-3"
            aria-label="Logout"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="truncate">Logout</span>
          </Button>
        </div>
      </aside>
    </>
  );
};

Sidebar.displayName = 'Sidebar';
export default Sidebar;
