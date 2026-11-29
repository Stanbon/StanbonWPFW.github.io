const blogloader = document.querySelector("#blogloader");
const blogStatus = document.querySelector("#blog-status");

function formatteerDatum(datum) {
  return new Intl.DateTimeFormat("nl-NL", { day: "2-digit", month: "long", year: "numeric" })
    .format(new Date(`${datum}T00:00:00`));
}

async function laadBlogposts() {
  try {
    const response = await fetch(`${window.PORTFOLIO_API_URL}/api/blogposts`);
    if (!response.ok) throw new Error(`API gaf status ${response.status}`);
    const blogposts = await response.json();

    blogloader.replaceChildren();
    if (!blogposts.length) {
      blogStatus.hidden = false;
      blogStatus.textContent = "Er zijn nog geen blogposts geplaatst.";
      return;
    }

    for (const blogpost of blogposts) {
      const artikel = document.createElement("article");
      artikel.className = "blog-bericht";
      const titel = document.createElement("h2");
      titel.textContent = blogpost.titel;
      const datum = document.createElement("p");
      datum.className = "datum";
      datum.textContent = formatteerDatum(blogpost.publicatiedatum);
      const inhoud = document.createElement("p");
      inhoud.textContent = blogpost.inhoud;
      artikel.append(titel, datum, inhoud);
      blogloader.append(artikel);
    }
    blogStatus.hidden = true;
  } catch (error) {
    console.error("Blogposts laden mislukt:", error);
    blogStatus.hidden = false;
    blogStatus.textContent = "Blogposts kunnen niet worden geladen. Start de API en controleer js/config.js.";
  }
}

laadBlogposts();
