import { useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { getProjects, deleteProject } from "../api/projects";
import { getBlogs, deleteBlog } from "../api/blogs";
import ManageList from "../components/ManageList";

export default function Manage() {
  const [items, setItems] = useState({ projecten: [], blogposts: [] });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getProjects({ signal: controller.signal }), getBlogs({ signal: controller.signal })])
      .then(([projecten, blogposts]) => setItems({ projecten, blogposts }))
      .catch((err) => { if (err.name !== "AbortError") setError(errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function remove(kind, item) {
    if (deleting || !window.confirm(`"${item.titel}" definitief verwijderen?`)) return;
    setDeleting({ kind, id: item.id });
    setError("");
    setMessage("");
    try {
      await (kind === "projecten" ? deleteProject(item.id) : deleteBlog(item.id));
      setItems((previous) => ({
        ...previous,
        [kind]: previous[kind].filter((entry) => entry.id !== item.id)
      }));
      setMessage(`${item.titel} is verwijderd.`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setDeleting(null);
    }
  }

  return <section className="beheer">
    <h1>Inhoud beheren</h1>
    {error && <p className="error" role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    {loading ? <p role="status">Gegevens worden geladen...</p> : ["projecten", "blogposts"].map((kind) =>
      <ManageList key={kind} kind={kind} items={items[kind]}
        onDelete={(item) => remove(kind, item)}
        busyId={deleting?.kind === kind ? deleting.id : null} />
    )}
  </section>;
}
