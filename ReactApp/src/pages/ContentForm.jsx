import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { errorMessage } from "../api/client";
import { getProject, createProject, updateProject } from "../api/projects";
import { getBlog, createBlog, updateBlog } from "../api/blogs";
import ContentEditor from "../components/ContentEditor";

const today = () => new Date().toLocaleDateString("sv-SE");
const blankProject = () => ({
  titel: "", beschrijving: "", categorie: "", datum: today(),
  afbeeldingUrl: "", afbeeldingAlt: "", zelfvoldoening: 3
});
const blankBlog = () => ({ titel: "", inhoud: "", publicatiedatum: today() });

export default function ContentForm() {
  const { type, id } = useParams();
  const isProject = type === "projecten";
  const validType = isProject || type === "blogposts";
  const validId = id === undefined || /^[1-9]\\d*$/.test(id);
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(() => isProject ? blankProject() : blankBlog());
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!validType || !validId) return;
    setError("");
    setInitialValues(isProject ? blankProject() : blankBlog());
    if (!id) { setLoading(false); return; }
    setLoading(true);
    const controller = new AbortController();
    (isProject ? getProject(id, { signal: controller.signal }) : getBlog(id, { signal: controller.signal }))
      .then(setInitialValues)
      .catch((err) => { if (err.name !== "AbortError") setError(err.status === 404 ? "Item niet gevonden (404)." : errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [type, id, isProject, validType, validId]);

  async function save(values) {
    setBusy(true);
    setError("");
    try {
      const body = isProject ? {
        titel: values.titel, beschrijving: values.beschrijving, categorie: values.categorie,
        datum: values.datum, afbeeldingUrl: values.afbeeldingUrl,
        afbeeldingAlt: values.afbeeldingAlt, zelfvoldoening: Number(values.zelfvoldoening)
      } : { titel: values.titel, inhoud: values.inhoud, publicatiedatum: values.publicatiedatum };
      // POST geeft het nieuwe item terug; PUT geeft 204 en dus geen response body.
      const result = id
        ? await (isProject ? updateProject(id, body) : updateBlog(id, body))
        : await (isProject ? createProject(body) : createBlog(body));
      navigate(`/${isProject ? "projecten" : "blog"}/${id || result.id}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!validType || !validId) return <p className="feedback" role="alert">Pagina niet gevonden (404).</p>;
  if (loading) return <p className="feedback" role="status">Gegevens worden geladen...</p>;
  if (id && error === "Item niet gevonden (404).") return <p className="feedback" role="alert">{error}</p>;
  return <section className="form-page">
    <Link to="/beheer">← Terug naar beheer</Link>
    <h1>{id ? "Bewerk" : "Nieuwe"} {isProject ? "project" : "blogpost"}</h1>
    <ContentEditor key={`${type}/${id ?? "nieuw"}`} kind={type} initialValues={initialValues}
      onSave={save} busy={busy} error={error} />
  </section>;
}
