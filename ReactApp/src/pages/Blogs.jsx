import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { errorMessage } from "../api/client";
import { getBlogs } from "../api/blogs";
import Status from "../components/Status";
import { formatDate } from "../utils/formatDate";

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    getBlogs({ signal: controller.signal })
      .then(setBlogs)
      .catch((err) => { if (err.name !== "AbortError") setError(errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  return <>
    <section className="pagina-titel"><h1>Mijn blog</h1><p>Over projecten en wat ik leer tijdens HBO-ICT.</p></section>
    <Status loading={loading} error={error} empty={!blogs.length && "Er zijn nog geen blogposts geplaatst."}>
      <section className="listing" aria-label="Blogposts">
        {blogs.map((post) => <article className="blog-bericht" key={post.id}>
          <h2><Link to={`/blog/${post.id}`}>{post.titel}</Link></h2>
          <p className="datum">{formatDate(post.publicatiedatum)}</p>
          <p className="preserve-lines">{post.inhoud}</p>
          <Link to={`/blog/${post.id}`}>Lees bericht</Link>
        </article>)}
      </section>
    </Status>
  </>;
}
