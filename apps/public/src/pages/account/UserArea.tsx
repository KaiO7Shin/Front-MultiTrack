import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { useSession } from "../../hooks/useSession";
import { AccountResultsPage } from "./AccountResultsPage";
import { ProfilePage } from "./ProfilePage";
import { RegistrationDetailPage } from "./RegistrationDetailPage";
import { RegistrationsPage } from "./RegistrationsPage";

export function UserArea() {
  const { user } = useSession();
  if (!user) return <Navigate to="/connexion" replace />;

  return (
    <section className="account-page">
      <div className="site-shell">
        <header className="account-heading">
          <p className="eyebrow">ESPACE PARTICIPANT</p>
          <h1>Bonjour, {user.username}</h1>
        </header>
        <nav className="account-nav" aria-label="Navigation de l’espace participant">
          <NavLink to="/espace/inscriptions">Mes inscriptions</NavLink>
          <NavLink to="/espace/informations">Mes informations</NavLink>
          <NavLink to="/espace/resultats">Mes résultats</NavLink>
        </nav>
        <Routes>
          <Route index element={<Navigate to="inscriptions" replace />} />
          <Route path="inscriptions" element={<RegistrationsPage />} />
          <Route path="inscriptions/:registrationId" element={<RegistrationDetailPage />} />
          <Route path="informations" element={<ProfilePage />} />
          <Route path="resultats" element={<AccountResultsPage key={user.email} />} />
          <Route path="*" element={<Navigate to="inscriptions" replace />} />
        </Routes>
      </div>
    </section>
  );
}
