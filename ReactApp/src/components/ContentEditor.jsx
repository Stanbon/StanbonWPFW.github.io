import { useEffect, useState } from "react";

export default function ContentEditor({ kind, initialValues, onSave, busy, error }) {
  const [values, setValues] = useState(initialValues);
  const isProject = kind === "projecten";

  useEffect(() => { setValues(initialValues); }, [initialValues]);

  function update(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: name === "zelfvoldoening" ? Number(value) : value }));
  }

  function submit(event) {
    event.preventDefault();
    if (!busy) onSave(values);
  }

  return <form onSubmit={submit}>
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
    <button type="submit" disabled={busy}>{busy ? "Opslaan..." : "Opslaan"}</button>
  </form>;
}
