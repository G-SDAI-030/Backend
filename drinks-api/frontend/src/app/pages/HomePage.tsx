import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { DrinkStatus } from '../../components/DrinkStatus';
import { listDrinks, type Drink } from '../../data/drinks';
import { errorMessage } from '../../data/http';

export function HomePage() {
    const [drinks, setDrinks] = useState<Drink[] | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        void listDrinks(controller.signal).then(setDrinks, error => {
            if (!controller.signal.aborted) setError(errorMessage(error));
        });
        return () => controller.abort();
    }, []);

    return (
        <section className="space-y-5">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Getränke</h1>
            {error && <p className="alert alert-error" role="alert">{error}</p>}
            {!drinks && !error && (
                <p className="flex items-center gap-3" role="status">
                    <span aria-hidden="true" className="loading loading-spinner loading-sm" />
                    Drinks werden geladen …
                </p>
            )}
            {drinks?.length === 0 && <p className="alert">Es gibt noch keine Drinks.</p>}
            {drinks && drinks.length > 0 && (
                <ul className="list rounded-box border border-base-300 bg-base-100 shadow-sm">
                    {drinks.map(drink => (
                        <li key={drink._id}>
                            <Link to={`/drink/${drink._id}`}
                                className="list-row flex flex-wrap items-center gap-x-4 gap-y-2 hover:bg-base-200 focus-visible:outline focus-visible:-outline-offset-2">
                                <span className="min-w-0 flex-1 wrap-anywhere text-base font-semibold">{drink.name}</span>
                                <DrinkStatus onMenu={drink.onMenu} />
                                <span aria-hidden="true">→</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
