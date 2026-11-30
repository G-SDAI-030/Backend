import { useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { createDrink, drinkNameSchema } from '../../data/drinks';
import { errorMessage } from '../../data/http';

export function CreateDrinkPage() {
    const { request } = useAuth();
    const navigate = useNavigate();
    const [pending, setPending] = useState(false);
    const [error, setError] = useState('');
    const [nameError, setNameError] = useState('');

    async function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const name = drinkNameSchema.safeParse(new FormData(event.currentTarget).get('name'));
        setError('');
        setNameError('');
        if (!name.success) {
            setNameError(name.error.issues[0].message);
            return;
        }
        setPending(true);
        try {
            const drink = await createDrink(request, name.data);
            void navigate(`/drink/${drink._id}`);
        } catch (error) {
            setError(errorMessage(error));
        } finally {
            setPending(false);
        }
    }

    return (
        <section className="card card-border mx-auto max-w-md bg-base-100 shadow-sm">
            <div className="card-body gap-5 sm:p-8">
                <h1 className="card-title text-2xl">Drink anlegen</h1>
                <form className="grid gap-4" onSubmit={submit} noValidate>
                    <div className="grid gap-2">
                        <label className="font-medium" htmlFor="name">Name</label>
                        <input id="name" name="name" required aria-invalid={Boolean(nameError)}
                            className={nameError ? 'input input-error w-full' : 'input w-full'}
                            aria-describedby={nameError ? 'name-error' : undefined} />
                        {nameError && <p className="alert alert-error" id="name-error" role="alert">{nameError}</p>}
                    </div>
                    <button className="btn btn-primary mt-1" type="submit" disabled={pending}>
                        {pending ? 'Wird gespeichert …' : 'Drink anlegen'}
                    </button>
                    {error && <p className="alert alert-error" role="alert">{error}</p>}
                </form>
            </div>
        </section>
    );
}
