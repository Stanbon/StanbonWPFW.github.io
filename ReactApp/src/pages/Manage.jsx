import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import { formatDate } from "./Projects";

export default function Manage() {
  const [items, setItems] = useState({ projecten: [], blogposts: [] });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function reload() {
    const [projects, blogs] = await Promise.all([api.get("/api/projects"), api.get("/api/blogposts")]);
    setItems({ projecten: projects, blogposts: blogs });
  }

  useEffect(() => {
    reload().catch((err) => setError(errorMessage(err))).finally(() => setLoading(false));
  }, []);

  async function remove(type, item) {
    if (!window.confirm(`"${item.titel}" definitief verwijderen?`)) return;
    setError("");
    setMessage("");
    try {
      await api.mutate(`/api/${type === "projecten" ? "projects" : "blogposts"}/${item.id}`, "DELETE");
      await reload();
      setMessage(`${item.titel} is verwijderd.`);
    } catch (err) { setError(errorMessage(err)); }
  }

  return <section className="beheer">
    <h1>Inhoud beheren</h1>
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    {loading ? <p role="status">Gegevens worden geladen...</p> : ["projecten", "blogposts"].map((type) => <section key={type}>
      <h2>{type === "projecten" ? "Projecten" : "Blogposts"}</h2>
      <Link className="knop" to={`/beheer/${type}/nieuw`}>Nieuwe {type === "projecten" ? "project" : "blogpost"}</Link>
      {!items[type].length && <p>Nog geen {type}.</p>}
      <ul className="beheer-lijst">
        {items[type].map((item) => <li key={item.id}>
          <span>{item.titel} · {formatDate(type === "projecten" ? item.datum : item.publicatiedatum)}</span>
          <span className="actions">
            <Link to={`/beheer/${type}/${item.id}`}>Bewerken</Link>
            <button type="button" onClick={() => remove(type, item)}>Verwijderen</button>
          </span>
        </li>)}
      </ul>
    </section>)}
  </section>;
}
