import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { errorMessage } from "../api/client";
import { useState } from "react";

export default function Layout() {
  const { user, loading, canEdit, isAdmin, logout } = useAuth();
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  async function signOut() {
    try {
      await logout();
      setMessage("");
      navigate("/");
    } catch (error) { setMessage(errorMessage(error)); }
  }
  return <>
    <header>
      <p className="logo">STAN BONGAERTS</p>
      <nav aria-label="Hoofdnavigatie">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/projecten">Portfolio</NavLink>
        <NavLink to="/blog">Blog</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        {canEdit && <NavLink to="/beheer">Beheer</NavLink>}
        {isAdmin && <NavLink to="/rollen">Rollen</NavLink>}
        {!loading && (user
          ? <button type="button" onClick={signOut}>Uitloggen ({user.email})</button>
          : <NavLink to="/inloggen">Inloggen</NavLink>)}
      </nav>
    </header>
    {message && <p className="feedback error" role="alert">{message}</p>}
    <main><Outlet /></main>
    <footer><p>© 2026 Stan Bongaerts</p><p>S.Bongaerts@student.hhs.nl</p></footer>
  </>;
}
