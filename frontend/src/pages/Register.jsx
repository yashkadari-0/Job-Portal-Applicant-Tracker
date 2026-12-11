import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth, normalizedRole } from '../context/AuthContext.jsx';
import { ErrorNotice } from '../components/Feedback.jsx';

export default function Register() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'ROLE_CANDIDATE' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { data } = await api.post('/api/auth/register', form);
      const user = signIn(data);
      navigate(normalizedRole(user.role) === 'RECRUITER' ? '/recruiter/dashboard' : '/candidate/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout register-layout">
      <section className="auth-aside">
        <div className="eyebrow">Good people. Good work.</div>
        <h1>Start with<br />what’s next.</h1>
        <p>One place to find thoughtful teams, strong candidates, and work worth doing.</p>
        <div className="aside-stamp">FIELD NOTES<br /><span>02 / OPEN DOORS</span></div>
      </section>
      <section className="auth-panel">
        <div className="eyebrow">Join the community</div>
        <h2>Create your account</h2>
        <p className="muted-copy">Set up your profile in a few quick steps.</p>
        <ErrorNotice error={error} />
        <Form onSubmit={submit} className="form-stack">
          <Form.Group>
            <Form.Label>Full name</Form.Label>
            <Form.Control autoComplete="name" required maxLength={120} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
          </Form.Group>
          <Form.Group>
            <Form.Label>Email address</Form.Label>
            <Form.Control type="email" autoComplete="email" required maxLength={190} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </Form.Group>
          <Form.Group>
            <Form.Label>Password</Form.Label>
            <Form.Control type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <Form.Text>Use at least 8 characters.</Form.Text>
          </Form.Group>
          <Form.Group>
            <Form.Label>I’m here as</Form.Label>
            <div className="role-choice">
              <Form.Check type="radio" name="role" id="candidate-role" label="Candidate" value="ROLE_CANDIDATE" checked={form.role === 'ROLE_CANDIDATE'} onChange={(event) => setForm({ ...form, role: event.target.value })} />
              <Form.Check type="radio" name="role" id="recruiter-role" label="Recruiter" value="ROLE_RECRUITER" checked={form.role === 'ROLE_RECRUITER'} onChange={(event) => setForm({ ...form, role: event.target.value })} />
            </div>
          </Form.Group>
          <Button type="submit" className="button-ink w-100" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</Button>
        </Form>
        <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
      </section>
    </div>
  );
}