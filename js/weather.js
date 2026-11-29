const weerTekst = document.querySelector("#weer-tekst");

async function laadWeer() {
  try {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=52.0705&longitude=4.3007&current=temperature_2m,wind_speed_10m,wind_direction_10m&wind_speed_unit=kmh";
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const weer = (await response.json()).current;
    weerTekst.textContent = `Temperatuur: ${weer.temperature_2m} °C | Wind: ${weer.wind_speed_10m} km/u uit ${weer.wind_direction_10m}°`;
  } catch (error) {
    console.error("Weer laden mislukt:", error);
    weerTekst.textContent = "Het weer kon niet geladen worden.";
  }
}

laadWeer();
