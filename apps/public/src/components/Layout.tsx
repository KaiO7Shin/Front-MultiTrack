import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { usePublicFlags } from "../hooks/usePublicFlags";
import { useSession } from "../hooks/useSession";
import { handoffFacebookClick, requestFacebookBrowserNotice } from "../lib/facebookBrowser";
import type { Theme } from "../types";
import { ConfirmModal } from "./ConfirmModal";
import { LogoutIcon, MoonIcon, SunIcon } from "./icons";

export function ThemeSwitcher({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-switcher"
      onClick={onToggle}
      aria-label={isDark ? "Activer le thème clair" : "Activer le thème sombre"}
      title={isDark ? "Thème clair" : "Thème sombre"}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

export function SiteHeader() {
  const { authenticated, logout } = useSession();
  const { flags } = usePublicFlags();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  function requestLogout() {
    setMenuOpen(false);
    setLogoutOpen(true);
  }

  function cancelLogout() {
    setLogoutOpen(false);
  }

  async function confirmLogout() {
    setLogoutOpen(false);
    await logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="site-header">
      <div className="site-shell header-inner">
        <Link className="brand-link" to="/" aria-label="Accueil TBB" onClick={() => setMenuOpen(false)}>
          <img className="brand-logo" src="/icons/multitrack.svg" alt="MultiTrack" />
          <span className="brand-event">TBB · Trail Bike Beer</span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="header-right">
          <nav id="main-navigation" className={`main-nav${menuOpen ? " open" : ""}`} aria-label="Navigation principale">
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>Accueil</NavLink>
            <NavLink to="/courses" onClick={() => setMenuOpen(false)}>Courses</NavLink>
            {flags?.pubInscrits && (
              <NavLink to="/inscrits" onClick={() => setMenuOpen(false)}>Inscrits</NavLink>
            )}
            {flags?.pubResultat === true && (
              <NavLink to="/resultats" onClick={() => setMenuOpen(false)}>Résultats</NavLink>
            )}
            <NavLink to="/a-propos" onClick={() => setMenuOpen(false)}>À propos</NavLink>
            <NavLink to="/contact" onClick={() => setMenuOpen(false)}>Contact</NavLink>
            {authenticated && (
              <NavLink className="nav-account-link" to="/espace/inscriptions" onClick={() => setMenuOpen(false)}>
                Mon espace
              </NavLink>
            )}
          </nav>
          {authenticated ? (
            <div className="header-actions">
              <Link className="text-link" to="/espace/inscriptions" onClick={() => setMenuOpen(false)}>Mon espace</Link>
              <button className="button button-ghost button-small" onClick={requestLogout}>
                Déconnexion
              </button>
            </div>
          ) : (
            <Link
              className="button button-dark button-small"
              to="/inscription"
              onClick={(event) => {
                setMenuOpen(false);
                handoffFacebookClick(event, "/inscription", () => {
                  requestFacebookBrowserNotice();
                  navigate("/inscription");
                });
              }}
            >
              S’inscrire
            </Link>
          )}
        </div>
      </div>
      <ConfirmModal
        open={logoutOpen}
        title="Se déconnecter ?"
        message="Voulez-vous vraiment vous déconnecter de votre compte ?"
        confirmLabel="Se déconnecter"
        icon={<LogoutIcon />}
        onCancel={cancelLogout}
        onConfirm={confirmLogout}
      />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-shell footer-inner">
        <div className="footer-brand">
          <img className="footer-logo" src="/icons/multitrack.svg" alt="MultiTrack" />
          <span className="footer-tagline">Plus loin ensemble</span>
        </div>
        <nav className="footer-legal" aria-label="Informations légales">
          <Link to="/confidentialite">Confidentialité</Link>
          <span className="footer-dot" aria-hidden="true" />
          <Link to="/conditions">Conditions d’utilisation</Link>
        </nav>
        <div className="footer-meta">
          <p>© 2026 MultiTrack</p>
          <span className="footer-dot" aria-hidden="true" />
          <span>Powered by VAHIRA</span>
        </div>
      </div>
    </footer>
  );
}

export function Page({
  title,
  intro,
  meta,
  compact,
  action,
  children,
}: {
  title: string;
  intro: string;
  meta?: ReactNode;
  compact?: boolean;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="page-section">
      <div className="site-shell">
        <header className={compact ? "page-heading page-heading-open" : "page-heading"}>
          <p className="eyebrow">TBB · TRAIL BIKE BEER</p>
          <div className="page-heading-title">
            <h1>{title}</h1>
            {action}
          </div>
          <p>{intro}</p>
          {meta}
        </header>
        {children}
      </div>
    </section>
  );
}
