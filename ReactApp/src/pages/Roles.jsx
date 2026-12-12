import { useState } from "react";
import { api, errorMessage } from "../api/client";

export default function Roles() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function promote(event) {
    event.preventDefault();
    setStatus(""); setError(""); setBusy(true);
    try {
      await api.mutate(`/api/auth/users/${encodeURIComponent(email)}/roles/editor`, "PUT");
      setStatus(`${email} heeft nu de rol Editor. Die gebruiker moet de pagina verversen om de nieuwe rol te zien.`);
      setEmail("");
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="form-page"><h1>Rollen beheren</h1>
    <p>Alleen Admin kan een bestaande Gast de rol Editor geven.</p>
    <form onSubmit={promote}>
      <label htmlFor="editor-email">E-mailadres van de Gast</label>
      <input id="editor-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
      {status && <p role="status">{status}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>Maak Editor</button>
    </form>
  </section>;
}
