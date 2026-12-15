import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { getBlog } from "../api/blogs";
import { formatDate } from "../utils/formatDate";
import { useAuth } from "../AuthContext";
import Status from "../components/Status";

export default function BlogDetail() {
  const { id } = useParams();
  const { canEdit } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!/^\d+$/.test(id)) { setError("Blogpost niet gevonden (404)."); setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getBlog(id, { signal: controller.signal })
      .then(setPost)
      .catch((err) => { if (err.name !== "AbortError") setError(err.status === 404 ? "Blogpost niet gevonden (404)." : errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id]);
  return <Status loading={loading} error={error}>
    {post && <article className="detail">
      <Link to="/blog">← Alle blogposts</Link>
      <h1>{post.titel}</h1>
      <p className="datum">{formatDate(post.publicatiedatum)}</p>
      <p className="preserve-lines">{post.inhoud}</p>
      {canEdit && <Link to={`/beheer/blogposts/${post.id}`}>Blogpost bewerken</Link>}
    </article>}
  </Status>;
}
