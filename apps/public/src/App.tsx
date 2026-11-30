import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { FacebookBrowserNotice } from "./components/FacebookBrowserNotice";
import { SiteFooter, SiteHeader, ThemeSwitcher } from "./components/Layout";
import { LoadingOverlay } from "./components/LoadingOverlay";
import { SessionProvider } from "./context/SessionProvider";
import { useSession } from "./hooks/useSession";
import { useTheme } from "./hooks/useTheme";
import { AuthPage } from "./pages/AuthPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { CoursesPage } from "./pages/CoursesPage";
import { HomePage } from "./pages/HomePage";
import { ResultsPage } from "./pages/ResultsPage";
import { InscritsPage } from "./pages/InscritsPage";
import { AboutPage, ContactPage } from "./pages/InfoPages";
import { PrivacyPolicyPage, TermsOfUsePage } from "./pages/LegalPages";
import { UserArea } from "./pages/account/UserArea";

function AppRoutes() {
  const { authenticated, user, sessionReady } = useSession();

  if (!sessionReady) {
    return <LoadingOverlay visible />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/inscrits" element={<InscritsPage />} />
      <Route path="/resultats" element={<ResultsPage />} />
      <Route path="/categories" element={<CategoriesPage />} />
      <Route path="/a-propos" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/confidentialite" element={<PrivacyPolicyPage />} />
      <Route path="/conditions" element={<TermsOfUsePage />} />
      <Route path="/inscription" element={<AuthPage initialTab="register" />} />
      <Route path="/connexion" element={<AuthPage initialTab="login" />} />
      <Route
        path="/espace/*"
        element={authenticated && user ? <UserArea /> : <Navigate to="/connexion" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function PublicShell() {
  const { theme, toggleTheme } = useTheme();
  const [showScrollToTop, setShowScrollToTop] = useState(false);

  useEffect(() => {
    const update = () => setShowScrollToTop(window.scrollY > 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="public-app">
      <SiteHeader />
      <FacebookBrowserNotice />
      <main>
        <AppRoutes />
      </main>
      <SiteFooter />
      <ThemeSwitcher theme={theme} onToggle={toggleTheme} />
      {showScrollToTop && (
        <button
          type="button"
          className="theme-switcher scroll-to-top"
          aria-label="Revenir en haut de la page"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <span aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function App() {
  return (
    <SessionProvider>
      <PublicShell />
    </SessionProvider>
  );
}

export default App;
