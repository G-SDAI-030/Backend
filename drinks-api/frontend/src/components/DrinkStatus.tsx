export function DrinkStatus({ onMenu }: { onMenu: boolean }) {
    return onMenu
        ? <span className="badge badge-success">Auf der Karte</span>
        : <span className="badge badge-outline">Nicht auf der Karte</span>;
}
