export default function Status({ loading, error, empty, children }) {
  if (loading) return <p className="feedback" role="status">Gegevens worden geladen...</p>;
  if (error) return <p className="feedback error" role="alert">{error}</p>;
  if (empty) return <p className="feedback" role="status">{typeof empty === "string" ? empty : "Er zijn nog geen items."}</p>;
  return children;
}
