import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { DrinkStatus } from '../../components/DrinkStatus';
import { useAuth } from '../../context/AuthContext';
import { deleteDrink, getDrink, updateDrink, type Drink } from '../../data/drinks';
import { errorMessage } from '../../data/http';

function DrinkDetails({ id }: { id: string }) {
    const { user, request } = useAuth();
    const [drink, setDrink] = useState<Drink | null>(null);
    const [error, setError] = useState('');
    const [pending, setPending] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const controller = new AbortController();
        void getDrink(id, controller.signal).then(setDrink, error => {
            if (!controller.signal.aborted) setError(errorMessage(error));
        });
        return () => controller.abort();
    }, [id]);

    if (!drink) {
        return error ? <p className="alert alert-error" role="alert">{error}</p> : (
            <p className="flex items-center gap-3" role="status">
                <span aria-hidden="true" className="loading loading-spinner loading-sm" />
                Drink wird geladen …
            </p>
        );
    }

    const canEdit = user !== null && (user.id === drink.ownerId || user.roles.includes('admin'));

    async function runAction(action: () => Promise<void>) {
        setPending(true);
        setError('');
        try {
            await action();
        } catch (error) {
            setError(errorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return (
        <section className="mx-auto max-w-xl space-y-4">
            <Link className="btn btn-ghost btn-sm" to="/">Zur Drink-Liste</Link>
            <div className="card card-border bg-base-100 shadow-sm">
                <div className="card-body gap-4 sm:p-8">
                    <h1 className="card-title wrap-anywhere text-2xl sm:text-3xl">{drink.name}</h1>
                    <DrinkStatus onMenu={drink.onMenu} />
                    {canEdit && (
                        <div className="card-actions mt-2 flex-wrap">
                            <button className="btn btn-primary" type="button" disabled={pending} onClick={() => void runAction(async () => {
                                setDrink(await updateDrink(request, id, !drink.onMenu));
                            })}>
                                {drink.onMenu ? 'Von der Karte nehmen' : 'Auf die Karte setzen'}
                            </button>
                            <button className="btn btn-error btn-soft" type="button" disabled={pending} onClick={() => void runAction(async () => {
                                await deleteDrink(request, id);
                                void navigate('/');
                            })}>Löschen</button>
                        </div>
                    )}
                    {error && <p className="alert alert-error" role="alert">{error}</p>}
                </div>
            </div>
        </section>
    );
}

export function DrinkPage() {
    const { id } = useParams();
    return id ? <DrinkDetails key={id} id={id} /> : <p className="alert">Drink nicht gefunden.</p>;
}
