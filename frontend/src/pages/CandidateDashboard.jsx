import { useEffect, useState } from 'react';
import { Badge, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import { EmptyState, ErrorNotice, LoadingLine, PageHeading } from '../components/Feedback.jsx';

const statusClass = {
  APPLIED: 'status-applied',
  SHORTLISTED: 'status-shortlisted',
  INTERVIEW: 'status-interview',
  REJECTED: 'status-rejected',
  HIRED: 'status-hired',
};

export default function CandidateDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    async function refreshApplications() {
      try {
        const { data } = await api.get('/api/applications/my-applications');
        if (active) {
          setApplications(data);
          setError(null);
        }
      } catch (requestError) {
        if (active) setError(requestError);
      } finally {
        if (active) setLoading(false);
      }
    }

    refreshApplications();
    const intervalId = window.setInterval(refreshApplications, 15000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="page-shell dashboard-page">
      <PageHeading eyebrow="Candidate workspace" title="Your applications" detail="Every opportunity you’ve put your name forward for, all in one place." action={<Button as={Link} to="/jobs" className="button-accent">Explore jobs <span aria-hidden="true">↗</span></Button>} />
      <div className="summary-band">
        <div><span className="summary-label">Applications sent</span><strong>{applications.length}</strong></div>
        <div><span className="summary-label">In progress</span><strong>{applications.filter((item) => ['APPLIED', 'SHORTLISTED', 'INTERVIEW'].includes(item.status)).length}</strong></div>
        <div className="summary-note">Your next chapter<br />is already in motion.</div>
      </div>
      <ErrorNotice error={error} />
      {loading ? <LoadingLine label="Loading applications" /> : applications.length === 0 ? (
        <EmptyState title="Your list starts here" detail="When you apply to a role, you’ll find its progress here."><Link to="/jobs">Browse open jobs</Link></EmptyState>
      ) : (
        <div className="application-list">
          {applications.map((application) => (
            <article className="application-row" key={application.id}>
              <div className="application-company">{application.company?.slice(0, 1).toUpperCase()}</div>
              <div className="application-info"><span className="eyebrow">{application.company}</span><h2>{application.jobTitle}</h2><p>Applied {new Date(application.appliedAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p></div>
              <Badge className={`status-badge ${statusClass[application.status] || ''}`}>{application.status?.replace('_', ' ')}</Badge>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}