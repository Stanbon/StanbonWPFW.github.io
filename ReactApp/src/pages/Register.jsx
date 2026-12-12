import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { errorMessage } from "../api/client";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(email, password);
      navigate("/", { replace: true });
    } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="form-page"><h1>Registreren als Gast</h1>
    <form onSubmit={submit}>
      <label htmlFor="register-email">E-mail</label>
      <input id="register-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
      <label htmlFor="register-password">Wachtwoord (minimaal 8 tekens, hoofdletter, kleine letter en cijfer)</label>
      <input id="register-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} />
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Even wachten..." : "Account maken"}</button>
      <p>Al een account? <Link to="/inloggen">Inloggen</Link></p>
    </form>
  </section>;
}
