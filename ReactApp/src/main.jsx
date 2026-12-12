import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Blogs from "./pages/Blogs";
import BlogDetail from "./pages/BlogDetail";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Manage from "./pages/Manage";
import ContentForm from "./pages/ContentForm";
import Roles from "./pages/Roles";
import "./style.css";

function Protected({ children, admin = false }) {
  const { user, loading, canEdit, isAdmin } = useAuth();
  const location = useLocation();
  if (loading) return <p className="feedback" role="status">Sessie controleren...</p>;
  if (!user) return <Navigate to="/inloggen" state={{ from: location.pathname }} replace />;
  if (admin ? !isAdmin : !canEdit) return <p className="feedback error" role="alert">Geen toegang (403). Alleen {admin ? "Admins" : "Editors en Admins"} kunnen deze pagina gebruiken.</p>;
  return children;
}

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="projecten" element={<Projects />} />
          <Route path="projecten/:id" element={<ProjectDetail />} />
          <Route path="blog" element={<Blogs />} />
          <Route path="blog/:id" element={<BlogDetail />} />
          <Route path="contact" element={<Contact />} />
          <Route path="inloggen" element={<Login />} />
          <Route path="registreren" element={<Register />} />
          <Route path="beheer" element={<Protected><Manage /></Protected>} />
          <Route path="beheer/:type/nieuw" element={<Protected><ContentForm /></Protected>} />
          <Route path="beheer/:type/:id" element={<Protected><ContentForm /></Protected>} />
          <Route path="rollen" element={<Protected admin><Roles /></Protected>} />
          <Route path="*" element={<p className="feedback" role="alert">Pagina niet gevonden (404).</p>} />
        </Route>
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);
