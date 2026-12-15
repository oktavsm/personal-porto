import { Mail, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/experiences", label: "Experiences" },
  { to: "/lead-self", label: "Lead Self" },
  { to: "/articles", label: "Articles" },
  { to: "/resume", label: "Resume" },
  { to: "/systems", label: "Systems" },
];

export function AdminLayout() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove("xp", "xp-chapters");
  }, []);

  return (
    <>
      <header className="site-nav">
        <div className="nav-inner">
          <Link className="brand" to="/" onClick={() => setOpen(false)}>
            <span className="brand-dot" />
            <span>Oktavianus Samuel</span>
          </Link>
          <button className="nav-toggle" type="button" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav className={`nav-links ${open ? "nav-links-open" : ""}`}>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
                {link.label}
              </NavLink>
            ))}
            <NavLink className="nav-contact" to="/contact" onClick={() => setOpen(false)}>
              <Mail size={15} /> Contact
            </NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
