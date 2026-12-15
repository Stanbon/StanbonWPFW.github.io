import { imageUrl } from "../api/image";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { getProject } from "../api/projects";
import { formatDate } from "../utils/formatDate";
import { useAuth } from "../AuthContext";
import Status from "../components/Status";

export default function ProjectDetail() {
  const { id } = useParams();
  const { canEdit } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!/^\d+$/.test(id)) { setError("Project niet gevonden (404)."); setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getProject(id, { signal: controller.signal })
      .then(setProject)
      .catch((err) => { if (err.name !== "AbortError") setError(err.status === 404 ? "Project niet gevonden (404)." : errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);
  return <Status loading={loading} error={error}>
    {project && <article className="detail">
      <Link to="/projecten">← Alle projecten</Link>
      <h1>{project.titel}</h1>
      {project.afbeeldingUrl && <img src={imageUrl(project.afbeeldingUrl)} alt={project.afbeeldingAlt} onError={(event) => { event.currentTarget.hidden = true; }} />}
      <p className="preserve-lines">{project.beschrijving}</p>
      <p>Categorie: {project.categorie} · {formatDate(project.datum)} · Zelfvoldoening: {project.zelfvoldoening}/5</p>
      {canEdit && <Link to={`/beheer/projecten/${project.id}`}>Project bewerken</Link>}
    </article>}
  </Status>;
}
