import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import RouteGuard from './components/RouteGuard.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import JobList from './pages/JobList.jsx';
import CandidateDashboard from './pages/CandidateDashboard.jsx';
import RecruiterDashboard from './pages/RecruiterDashboard.jsx';
import { normalizedRole, useAuth } from './context/AuthContext.jsx';

function HomeRedirect() {
  const { user } = useAuth();
  const role = normalizedRole(user?.role);
  if (role === 'CANDIDATE') return <Navigate to="/candidate/dashboard" replace />;
  if (role === 'RECRUITER') return <Navigate to="/recruiter/dashboard" replace />;
  return <JobList />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/jobs" element={<JobList />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/candidate/dashboard" element={<RouteGuard role="CANDIDATE"><CandidateDashboard /></RouteGuard>} />
          <Route path="/recruiter/dashboard" element={<RouteGuard role="RECRUITER"><RecruiterDashboard /></RouteGuard>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer"><span>fieldwork<span className="brand-period">.</span></span><span>Good work starts with a good match.</span></footer>
    </BrowserRouter>
  );
}