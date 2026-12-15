import { Link } from "react-router-dom";
import { formatDate } from "../utils/formatDate";

export default function ManageList({ kind, items, onDelete, busyId }) {
  const isProject = kind === "projecten";
  return <section>
    <h2>{isProject ? "Projecten" : "Blogposts"}</h2>
    <Link className="knop" to={`/beheer/${kind}/nieuw`}>Nieuwe {isProject ? "project" : "blogpost"}</Link>
    {!items.length && <p>Nog geen {kind}.</p>}
    <ul className="beheer-lijst">
      {items.map((item) => <li key={item.id}>
        <span>{item.titel} · {formatDate(isProject ? item.datum : item.publicatiedatum)}</span>
        <span className="actions">
          <Link to={`/beheer/${kind}/${item.id}`}>Bewerken</Link>
          <button type="button" disabled={busyId === item.id} onClick={() => onDelete(item)}>
            {busyId === item.id ? "Verwijderen..." : "Verwijderen"}
          </button>
        </span>
      </li>)}
    </ul>
  </section>;
}
