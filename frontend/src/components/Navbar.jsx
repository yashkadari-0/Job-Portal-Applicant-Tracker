import { Container, Nav, Navbar as BootstrapNavbar, Button } from 'react-bootstrap';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { normalizedRole, useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const role = normalizedRole(user?.role);

  function logout() {
    signOut();
    navigate('/');
  }

  return (
    <BootstrapNavbar expand="lg" className="site-nav">
      <Container className="nav-container">
        <BootstrapNavbar.Brand as={Link} to="/" className="brand-mark">
          <span className="brand-symbol" aria-hidden="true">f</span>
          <span>fieldwork<span className="brand-period">.</span></span>
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="main-navigation" />
        <BootstrapNavbar.Collapse id="main-navigation">
          <Nav className="me-auto nav-links">
            <Nav.Link as={NavLink} to="/jobs">Find a job</Nav.Link>
            {role === 'CANDIDATE' && <Nav.Link as={NavLink} to="/candidate/dashboard">My applications</Nav.Link>}
            {role === 'RECRUITER' && <Nav.Link as={NavLink} to="/recruiter/dashboard">Hiring dashboard</Nav.Link>}
          </Nav>
          <div className="nav-account">
            {user ? (
              <>
                <span className="nav-greeting">{user.fullName}</span>
                <Button variant="outline-dark" size="sm" onClick={logout}>Log out</Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login" className="nav-login">Log in</Nav.Link>
                <Button as={Link} to="/register" size="sm" className="button-ink">Create account</Button>
              </>
            )}
          </div>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
}