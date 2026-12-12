import { imageUrl } from "../api/image";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import Status from "../components/Status";

export function formatDate(date) {
  return date ? new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${date}T00:00:00`)) : "Geen datum";
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("datum");
  const [direction, setDirection] = useState("aflopend");
  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/projects", { signal: controller.signal })
      .then(setProjects)
      .catch((err) => { if (err.name !== "AbortError") setError(errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const sorted = [...projects].sort((a, b) => {
    const diff = sortBy === "datum" ? a.datum.localeCompare(b.datum) : a.zelfvoldoening - b.zelfvoldoening;
    return direction === "aflopend" ? -diff : diff;
  });
  return <>
    <section className="pagina-titel"><h1>Mijn projecten</h1><p>Projecten die ik tijdens mijn opleiding heb gemaakt.</p></section>
    <div className="sorteer-opties">
      <label htmlFor="sort-by">Sorteer op</label>
      <select id="sort-by" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
        <option value="datum">Datum</option><option value="zelfvoldoening">Zelfvoldoening</option>
      </select>
      <label htmlFor="direction">Volgorde</label>
      <select id="direction" value={direction} onChange={(event) => setDirection(event.target.value)}>
        <option value="aflopend">Aflopend</option><option value="oplopend">Oplopend</option>
      </select>
    </div>
    <Status loading={loading} error={error} empty={!sorted.length && "Er zijn nog geen projecten toegevoegd."}>
      <section className="listing" aria-label="Projecten">
        {sorted.map((project) => <article className="project" key={project.id}>
          {project.afbeeldingUrl && <img src={imageUrl(project.afbeeldingUrl)} alt={project.afbeeldingAlt} onError={(event) => { event.currentTarget.hidden = true; }} />}
          <div>
            <h2><Link to={`/projecten/${project.id}`}>{project.titel}</Link></h2>
            <p>{project.beschrijving}</p>
            <p>Categorie: {project.categorie} · Datum: {formatDate(project.datum)} · Zelfvoldoening: {project.zelfvoldoening}/5</p>
            <Link to={`/projecten/${project.id}`}>Bekijk project</Link>
          </div>
        </article>)}
      </section>
    </Status>
  </>;
}
