import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';

export function ProtectedLayout() {
    const { signedIn, checkSession } = useAuth();

    if (checkSession) {
        return (
            <p className="flex items-center gap-3" role="status">
                <span aria-hidden="true" className="loading loading-spinner loading-sm" />
                Sitzung wird geprüft …
            </p>
        );
    }
    return signedIn ? <Outlet /> : <Navigate to="/login" replace />;
}
