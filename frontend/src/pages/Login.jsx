import { useState } from 'react';
import { Alert, Button, Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth, normalizedRole } from '../context/AuthContext.jsx';
import { ErrorNotice } from '../components/Feedback.jsx';

function dashboardPath(role) {
  return normalizedRole(role) === 'RECRUITER' ? '/recruiter/dashboard' : '/candidate/dashboard';
}

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post('/api/auth/login', form);
      const user = signIn(data);
      navigate(location.state?.from?.pathname || dashboardPath(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-aside">
        <div className="eyebrow">A better way to move forward</div>
        <h1>Make work<br />work for you.</h1>
        <p>Find a role that fits your next chapter, or meet the person who will help build yours.</p>
        <div className="aside-stamp">FIELD NOTES<br /><span>01 / PEOPLE FIRST</span></div>
      </section>
      <section className="auth-panel">
        <div className="eyebrow">Welcome back</div>
        <h2>Sign in to Fieldwork</h2>
        <p className="muted-copy">Pick up where your next opportunity begins.</p>
        <ErrorNotice error={error} />
        <Form onSubmit={submit} className="form-stack">
          <Form.Group>
            <Form.Label>Email address</Form.Label>
            <Form.Control type="email" autoComplete="email" required maxLength={190} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </Form.Group>
          <Form.Group>
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" autoComplete="current-password" required minLength={8} maxLength={72} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </Form.Group>
          <Button type="submit" className="button-ink w-100" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
        </Form>
        <div className="auth-switch">New to Fieldwork? <Link to="/register">Create an account</Link></div>
      </section>
    </div>
  );
}