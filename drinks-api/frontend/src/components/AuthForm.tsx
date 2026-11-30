import { useState, type SubmitEvent } from 'react';
import { Navigate } from 'react-router';
import { z } from 'zod/v4';
import { useAuth } from '../context/AuthContext';
import { credentialsSchema } from '../data/auth';
import { errorMessage } from '../data/http';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
    const { signedIn, signIn, signUp, checkSession, signingIn } = useAuth();
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<{ email?: string[]; password?: string[] }>({});
    const label = mode === 'login' ? 'Anmelden' : 'Registrieren';

    if (checkSession) {
        return (
            <p className="flex items-center gap-3" role="status">
                <span aria-hidden="true" className="loading loading-spinner loading-sm" />
                Sitzung wird geprüft …
            </p>
        );
    }
    if (signedIn) return <Navigate to="/create" replace />;

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const result = credentialsSchema.safeParse({ email: form.get('email'), password: form.get('password') });

        setError('');
        setFieldErrors({});
        if (!result.success) {
            setFieldErrors(z.flattenError(result.error).fieldErrors);
            return;
        }

        try {
            const authenticate = mode === 'login' ? signIn : signUp;
            await authenticate(result.data);
        } catch (error) {
            setError(errorMessage(error));
        }
    }

    return (
        <section className="card card-border mx-auto max-w-md bg-base-100 shadow-sm">
            <div className="card-body gap-5 sm:p-8">
                <h1 className="card-title text-2xl">{label}</h1>
                <form className="grid gap-4" onSubmit={submit} noValidate>
                    <div className="grid gap-2">
                        <label className="font-medium" htmlFor="email">E-Mail-Adresse</label>
                        <input id="email" name="email" type="email" autoComplete="email" required
                            className={fieldErrors.email ? 'input input-error w-full' : 'input w-full'}
                            aria-invalid={Boolean(fieldErrors.email)}
                            aria-describedby={fieldErrors.email ? 'email-error' : undefined} />
                        {fieldErrors.email && (
                            <p className="alert alert-error text-sm" id="email-error" role="alert">{fieldErrors.email[0]}</p>
                        )}
                    </div>
                    <div className="grid gap-2">
                        <label className="font-medium" htmlFor="password">Passwort</label>
                        <input id="password" name="password" type="password" required
                            className={fieldErrors.password ? 'input input-error w-full' : 'input w-full'}
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                            aria-invalid={Boolean(fieldErrors.password)}
                            aria-describedby={fieldErrors.password ? 'password-error' : undefined} />
                        {fieldErrors.password && (
                            <p className="alert alert-error text-sm" id="password-error" role="alert">{fieldErrors.password[0]}</p>
                        )}
                    </div>
                    <button className="btn btn-primary mt-1" type="submit" disabled={signingIn}>
                        {signingIn ? 'Bitte warten …' : label}
                    </button>
                    {error && <p className="alert alert-error" role="alert">{error}</p>}
                </form>
            </div>
        </section>
    );
}
