import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { FullPageLoader } from '@/shared/components/ui';

const ProtectedRoute = ({ children }) => {
    const { user, sessionRestoring } = useSelector((state) => state.auth);
    const location = useLocation();

    if (sessionRestoring) {
        return <FullPageLoader label="Checking authentication…" />;
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (user.userStatus !== 'approved') {
        return <Navigate to="/auth/pending-approval" replace />;
    }

    return children;
};

ProtectedRoute.displayName = 'ProtectedRoute';
export default ProtectedRoute;
