import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../data/http';

export function Navbar() {
    const { user, signedIn, checkSession, signingIn, signOut, error } = useAuth();
    const [logoutError, setLogoutError] = useState('');
    const [loggingOut, setLoggingOut] = useState(false);
    const navigate = useNavigate();

    async function handleLogout() {
        setLogoutError('');
        setLoggingOut(true);
        try {
            await signOut();
            void navigate('/', { replace: true });
        } catch (error) {
            setLogoutError(errorMessage(error));
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <header className="border-b border-base-300 bg-base-100">
            <nav aria-label="Hauptnavigation" className="navbar mx-auto max-w-4xl flex-wrap justify-between gap-2 px-4 sm:px-6">
                <Link className="btn btn-ghost px-2 text-lg font-bold" to="/">Drinks</Link>
                <ul className="flex flex-wrap items-center gap-2">
                    {!checkSession && !signingIn && (signedIn ? (
                        <>
                            <li><Link className="btn btn-primary btn-sm" to="/create">Drink anlegen</Link></li>
                            <li>
                                <button className="btn btn-ghost btn-sm" type="button" disabled={loggingOut} onClick={handleLogout}>
                                    {loggingOut ? 'Wird abgemeldet …' : 'Abmelden'}
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li><Link className="btn btn-ghost btn-sm" to="/login">Anmelden</Link></li>
                            <li><Link className="btn btn-primary btn-sm" to="/register">Registrieren</Link></li>
                        </>
                    ))}
                </ul>
            </nav>
            {user && (
                <p className="mx-auto max-w-4xl wrap-anywhere px-4 pb-3 text-sm text-base-content/75 sm:px-6">
                    Angemeldet als {user.email}
                </p>
            )}
            {(error || logoutError) && (
                <div className="mx-auto max-w-4xl px-4 pb-3 sm:px-6">
                    <p className="alert alert-error" role="alert">{error || logoutError}</p>
                </div>
            )}
        </header>
    );
}
