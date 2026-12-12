import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, errorMessage } from "../api/client";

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
  const validId = id === undefined || /^\d+$/.test(id);
  const endpoint = isProject ? "/api/projects" : "/api/blogposts";
  const navigate = useNavigate();
  const [values, setValues] = useState(isProject ? blankProject : blankBlog);
  const [loading, setLoading] = useState(Boolean(id));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!validType || !validId) { setError("Pagina niet gevonden (404)."); setLoading(false); return; }
    setValues(isProject ? blankProject() : blankBlog());
    setError("");
    if (!id) { setLoading(false); return; }
    setLoading(true);
    const controller = new AbortController();
    api.get(`${endpoint}/${id}`, { signal: controller.signal })
      .then(setValues)
      .catch((err) => { if (err.name !== "AbortError") setError(err.status === 404 ? "Item niet gevonden (404)." : errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [endpoint, id, isProject, validType, validId]);

  function update(event) {
    const { name, value } = event.target;
    setValues((old) => ({ ...old, [name]: name === "zelfvoldoening" ? Number(value) : value }));
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = isProject ? {
        titel: values.titel, beschrijving: values.beschrijving,
        categorie: values.categorie, datum: values.datum,
        afbeeldingUrl: values.afbeeldingUrl, afbeeldingAlt: values.afbeeldingAlt,
        zelfvoldoening: Number(values.zelfvoldoening)
      } : {
        titel: values.titel, inhoud: values.inhoud, publicatiedatum: values.publicatiedatum
      };
      const created = await api.mutate(id ? `${endpoint}/${id}` : endpoint, id ? "PUT" : "POST", body);
      navigate(`/${isProject ? "projecten" : "blog"}/${id || created.id}`);
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  if (!validType || !validId) return <p className="feedback" role="alert">Pagina niet gevonden (404).</p>;
  if (loading) return <p className="feedback" role="status">Gegevens worden geladen...</p>;
  if (id && error === "Item niet gevonden (404).") return <p className="feedback" role="alert">{error}</p>;
  return <section className="form-page">
    <Link to="/beheer">← Terug naar beheer</Link>
    <h1>{id ? "Bewerk" : "Nieuwe"} {isProject ? "project" : "blogpost"}</h1>
    <form onSubmit={submit}>
      <label htmlFor="titel">Titel</label>
      <input id="titel" name="titel" required maxLength={isProject ? 150 : 200} value={values.titel} onChange={update} />
      {isProject ? <>
        <label htmlFor="beschrijving">Beschrijving</label>
        <textarea id="beschrijving" name="beschrijving" required maxLength={2000} value={values.beschrijving} onChange={update} />
        <label htmlFor="categorie">Categorie</label>
        <input id="categorie" name="categorie" required maxLength={100} value={values.categorie} onChange={update} />
        <label htmlFor="datum">Datum</label>
        <input id="datum" name="datum" type="date" required value={values.datum} onChange={update} />
        <label htmlFor="afbeeldingUrl">Afbeelding-URL</label>
        <input id="afbeeldingUrl" name="afbeeldingUrl" required maxLength={500} value={values.afbeeldingUrl} onChange={update} placeholder="/images/autohome.jpg" />
        <label htmlFor="afbeeldingAlt">Alternatieve tekst afbeelding</label>
        <input id="afbeeldingAlt" name="afbeeldingAlt" required maxLength={250} value={values.afbeeldingAlt} onChange={update} />
        <label htmlFor="zelfvoldoening">Zelfvoldoening (1–5)</label>
        <input id="zelfvoldoening" name="zelfvoldoening" type="number" min="1" max="5" required value={values.zelfvoldoening} onChange={update} />
      </> : <>
        <label htmlFor="inhoud">Inhoud</label>
        <textarea id="inhoud" name="inhoud" required maxLength={10000} value={values.inhoud} onChange={update} />
        <label htmlFor="publicatiedatum">Publicatiedatum</label>
        <input id="publicatiedatum" name="publicatiedatum" type="date" required value={values.publicatiedatum} onChange={update} />
      </>}
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? "Opslaan..." : "Opslaan"}</button>
    </form>
  </section>;
}
