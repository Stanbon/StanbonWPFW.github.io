import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Home() {
  const [weather, setWeather] = useState("Weer wordt geladen...");
  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.open-meteo.com/v1/forecast?latitude=52.0705&longitude=4.3007&current=temperature_2m,wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh", { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error("Weerdienst niet beschikbaar"); return response.json(); })
      .then(({ current }) => setWeather(`Temperatuur: ${current.temperature_2m} °C | Wind: ${current.wind_speed_10m} km/u uit ${current.wind_direction_10m}°`))
      .catch((error) => { if (error.name !== "AbortError") setWeather("Het weer kon niet geladen worden."); });
    return () => controller.abort();
  }, []);
  return <section className="wie-ben-ik">
    <img src="/images/stan.webp" alt="Stan Bongaerts met een hert in een natuurpark." />
    <div className="intro-tekst">
      <h1>Stan Bongaerts</h1>
      <h2>Software Engineer</h2>
      <h3>Wie ben ik?</h3>
      <p>Ik ben Stan Bongaerts, student HBO-ICT aan De Haagse Hogeschool. Op deze website houd ik mijn projectportfolio en blog bij.</p>
      <Link className="knop" to="/projecten">Bekijk mijn portfolio</Link>
      <section className="weer" aria-labelledby="weer-titel">
        <h4 id="weer-titel">Het weer in Den Haag</h4>
        <p role="status">{weather}</p>
      </section>
    </div>
  </section>;
}
