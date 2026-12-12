import { useState } from "react";

export default function Contact() {
  const [status, setStatus] = useState("");
  function submit(event) {
    event.preventDefault();
    setStatus("Dit formulier verstuurt nog geen e-mail; er is geen contactendpoint in de API.");
  }
  return <section className="form-page"><h1>Contact</h1>
    <form onSubmit={submit}>
      <label htmlFor="naam">Naam</label><input id="naam" name="naam" required minLength={2} />
      <label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required />
      <label htmlFor="bericht">Bericht</label><textarea id="bericht" name="bericht" required minLength={10} />
      <button>Versturen</button>
      <p role="status">{status}</p>
    </form>
  </section>;
}
