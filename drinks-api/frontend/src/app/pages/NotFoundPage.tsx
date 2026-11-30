import { Link } from 'react-router';

export function NotFoundPage() {
    return (
        <section className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Seite nicht gefunden</h1>
            <Link className="btn btn-primary" to="/">Zur Drink-Liste</Link>
        </section>
    );
}
