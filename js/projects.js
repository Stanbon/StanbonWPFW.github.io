const projectloader = document.querySelector("#projectloader");
const projectStatus = document.querySelector("#project-status");
const sorteerKeuze = document.querySelector("#sorteer-keuze");
const sorteerRichting = document.querySelector("#sorteer-richting");
let projecten = [];

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value ?? "";
  return element.innerHTML;
}

function formatteerDatum(datum) {
  return new Intl.DateTimeFormat("nl-NL", {
    year: "numeric", month: "long", day: "numeric"
  }).format(new Date(`${datum}T00:00:00`));
}

function toonProjecten() {
  const eigenschap = sorteerKeuze.value;
  const richting = sorteerRichting.value === "oplopend" ? 1 : -1;
  const gesorteerd = [...projecten].sort((a, b) => {
    const waardeA = eigenschap === "datum" ? new Date(a.datum) : a.zelfvoldoening;
    const waardeB = eigenschap === "datum" ? new Date(b.datum) : b.zelfvoldoening;
    return (waardeA - waardeB) * richting;
  });

  projectloader.replaceChildren();
  if (!gesorteerd.length) {
    projectloader.textContent = "Er zijn nog geen projecten toegevoegd.";
    return;
  }

  for (const project of gesorteerd) {
    const artikel = document.createElement("article");
    artikel.className = "project";
    const afbeelding = document.createElement("img");
    afbeelding.src = project.afbeeldingUrl;
    afbeelding.alt = project.afbeeldingAlt;
    const inhoud = document.createElement("div");
    const titel = document.createElement("h2");
    titel.textContent = project.titel;
    const beschrijving = document.createElement("p");
    beschrijving.textContent = project.beschrijving;
    const gegevens = document.createElement("p");
    gegevens.textContent = `Datum: ${formatteerDatum(project.datum)} · Zelfvoldoening: ${project.zelfvoldoening}/5`;
    inhoud.append(titel, beschrijving, gegevens);
    artikel.append(afbeelding, inhoud);
    projectloader.append(artikel);
  }
}

async function laadProjecten() {
  try {
    const response = await fetch(`${window.PORTFOLIO_API_URL}/api/projects`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    projecten = await response.json();
    projectStatus.textContent = "";
    toonProjecten();
  } catch (error) {
    console.error("Projecten laden mislukt:", error);
    projectStatus.textContent = "Projecten kunnen niet worden geladen. Controleer de API-URL in js/config.js.";
  }
}

sorteerKeuze.addEventListener("change", toonProjecten);
sorteerRichting.addEventListener("change", toonProjecten);
laadProjecten();
