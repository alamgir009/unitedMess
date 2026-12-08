import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { FullPageLoader } from '@/shared/components/ui';

/**
 * GuestRoute — wraps routes that should only be accessible to unauthenticated users
 * (e.g., Login, Register, Home landing page).
 */
const GuestRoute = ({ children }) => {
    const { user, sessionRestoring, isLoading } = useSelector((state) => state.auth);
    const location = useLocation();

    if (sessionRestoring || isLoading) {
        return <FullPageLoader label="Checking authentication…" />;
    }

    if (user && user.userStatus === 'approved') {
        const from = location.state?.from?.pathname || '/dashboard';
        return <Navigate to={from} replace />;
    }

    return children;
};

GuestRoute.displayName = 'GuestRoute';
export default GuestRoute;
