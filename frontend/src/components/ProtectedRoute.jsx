import { Navigate, Outlet } from 'react-router-dom';
import { getUserContext } from '../utils/auth';

const ProtectedRoute = ({ allowedRoles }) => {
    const user = getUserContext();

    if (!user) {
        // User not logged in
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // User logged in, but wrong role
        if (user.role === 'Instructor') return <Navigate to="/instructor/dashboard" replace />;
        if (user.role === 'Student') return <Navigate to="/student/catalog" replace />;
        return <Navigate to="/" replace />;
    }

    // Wrap the matched child routes
    return <Outlet />;
};

export default ProtectedRoute;
