import { Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LoginPage } from "./components/LoginPage";
import { UnauthorizedPage } from "./components/UnauthorizedPage";
import { AppLayout } from "./components/AppLayout";
import Dashboard from "./components/Dashboard";
import GuardiansPage from "./components/GuardiansPage";
import { OrphansPage } from "./components/OrphansPage";
import { SponsorsPage } from "./components/SponsorsPage";
import { SponsorshipsPage } from "./components/SponsorshipsPage";
import { TransactionsPage } from "./components/TransactionsPage";
import { UserManagementPage } from "./components/UserManagementPage";
import { UserProfilePage } from "./components/UserProfilePage";
import { OrphanProfile } from "./components/OrphanProfile";
import { GuardianProfile } from "./components/GuardianProfile";
import { SponsorProfile } from "./components/SponsorProfile";
import { SponsorshipProfile } from "./components/SponsorshipProfile";
import OfflineBanner from "./components/OfflineBanner";
import { authService } from "./services/auth";

function OrphansRoute() {
  const navigate = useNavigate();
  return <OrphansPage onViewOrphan={(id) => navigate(`/orphans/${id}`)} />;
}

function GuardiansRoute() {
  const navigate = useNavigate();
  return <GuardiansPage onViewGuardian={(id) => navigate(`/guardians/${id}`)} />;
}

function SponsorsRoute() {
  const navigate = useNavigate();
  return <SponsorsPage onViewSponsor={(id) => navigate(`/sponsors/${id}`)} />;
}

function SponsorshipsRoute() {
  const navigate = useNavigate();
  return <SponsorshipsPage onViewSponsorship={(id) => navigate(`/sponsorships/${id}`)} />;
}

function OrphanProfileRoute() {
  const navigate = useNavigate();
  const { id } = useParams();
  if (!id) return <Navigate to="/orphans" replace />;
  return (
    <OrphanProfile
      orphanId={id}
      onBack={() => navigate(-1)}
      onViewGuardian={(guardianId) => navigate(`/guardians/${guardianId}`)}
      onViewOrphan={(orphanId) => navigate(`/orphans/${orphanId}`)}
      onViewSponsor={(sponsorId) => navigate(`/sponsors/${sponsorId}`)}
      onViewSponsorship={(sponsorshipId) => navigate(`/sponsorships/${sponsorshipId}`)}
    />
  );
}

function GuardianProfileRoute() {
  const navigate = useNavigate();
  const { id } = useParams();
  if (!id) return <Navigate to="/guardians" replace />;
  return (
    <GuardianProfile
      guardianId={id}
      onBack={() => navigate(-1)}
      onViewOrphan={(orphanId) => navigate(`/orphans/${orphanId}`)}
    />
  );
}

function SponsorProfileRoute() {
  const navigate = useNavigate();
  const { id } = useParams();
  if (!id) return <Navigate to="/sponsors" replace />;
  return (
    <SponsorProfile
      sponsorId={id}
      onBack={() => navigate(-1)}
      onViewOrphan={(orphanId) => navigate(`/orphans/${orphanId}`)}
    />
  );
}

function SponsorshipProfileRoute() {
  const navigate = useNavigate();
  const { id } = useParams();
  if (!id) return <Navigate to="/sponsorships" replace />;
  return (
    <SponsorshipProfile
      sponsorshipId={id}
      onBack={() => navigate(-1)}
      onViewSponsor={(sponsorId) => navigate(`/sponsors/${sponsorId}`)}
      onViewOrphan={(orphanId) => navigate(`/orphans/${orphanId}`)}
    />
  );
}

function App() {
  const isAuthenticated = authService.isAuthenticated();
  const isAuthEnabled = import.meta.env.VITE_AUTH_ENABLED !== "false";

  return (
    <>
      <OfflineBanner />
      <Routes>
        <Route
          path="/login"
          element={
            !isAuthEnabled ? <Navigate to="/" replace /> : isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
          }
        />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/guardians" element={<GuardiansRoute />} />
            <Route path="/guardians/:id" element={<GuardianProfileRoute />} />
            <Route path="/orphans" element={<OrphansRoute />} />
            <Route path="/orphans/:id" element={<OrphanProfileRoute />} />
            <Route path="/sponsors" element={<SponsorsRoute />} />
            <Route path="/sponsors/:id" element={<SponsorProfileRoute />} />
            <Route path="/sponsorships" element={<SponsorshipsRoute />} />
            <Route path="/sponsorships/:id" element={<SponsorshipProfileRoute />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/profile" element={<UserProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
