import { useEffect, useState } from 'react';
import { Badge, Button, Form, Modal } from 'react-bootstrap';
import api from '../api/axios.js';
import { useAuth, normalizedRole } from '../context/AuthContext.jsx';
import { EmptyState, ErrorNotice, LoadingLine, PageHeading } from '../components/Feedback.jsx';

function dateLabel(value) {
  return value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently posted';
}

export default function JobList() {
  const { user } = useAuth();
  const isCandidate = normalizedRole(user?.role) === 'CANDIDATE';
  const [jobs, setJobs] = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [query, setQuery] = useState({ keyword: '', location: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [resume, setResume] = useState(null);
  const [applyError, setApplyError] = useState(null);
  const [applying, setApplying] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    api.get('/api/jobs', { params: query })
      .then(({ data }) => { if (active) setJobs(data); })
      .catch((requestError) => { if (active) setError(requestError); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [query]);

  useEffect(() => {
    if (!isCandidate) {
      setAppliedIds(new Set());
      return;
    }
    let active = true;
    api.get('/api/applications/my-applications')
      .then(({ data }) => { if (active) setAppliedIds(new Set(data.map((application) => application.jobId))); })
      .catch(() => { if (active) setAppliedIds(new Set()); });
    return () => { active = false; };
  }, [isCandidate, user?.token]);

  function search(event) {
    event.preventDefault();
    setQuery({ keyword: keyword.trim(), location: location.trim() });
  }

  async function submitApplication(event) {
    event.preventDefault();
    if (!resume) return;
    setApplying(true);
    setApplyError(null);
    const body = new FormData();
    body.append('jobId', String(selectedJob.id));
    body.append('resume', resume);
    try {
      await api.post('/api/applications', body);
      setAppliedIds((current) => new Set(current).add(selectedJob.id));
      setSelectedJob(null);
      setResume(null);
      setNotice('Application sent. Good luck with what’s next.');
    } catch (requestError) {
      setApplyError(requestError);
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="page-shell jobs-page">
      <div className="jobs-intro">
        <div className="eyebrow">Work worth finding</div>
        <h1>Find your next<br /><span>good thing.</span></h1>
        <p>Real roles, thoughtful teams, and a clearer path to work that fits.</p>
        <div className="intro-index"><span>01</span> EXPLORE OPEN ROLES <i /></div>
      </div>
      <div className="jobs-content">
        <PageHeading eyebrow="Open positions" title="The job board" detail={`${jobs.length} ${jobs.length === 1 ? 'role' : 'roles'} to explore`} />
        <Form className="search-strip" onSubmit={search}>
          <Form.Group className="search-field">
            <Form.Label>Role or keyword</Form.Label>
            <Form.Control placeholder="e.g. Product designer" value={keyword} onChange={(event) => setKeyword(event.target.value)} />
          </Form.Group>
          <Form.Group className="search-field">
            <Form.Label>Location</Form.Label>
            <Form.Control placeholder="City or remote" value={location} onChange={(event) => setLocation(event.target.value)} />
          </Form.Group>
          <Button type="submit" className="button-ink search-button">Search roles</Button>
        </Form>
        {notice && <div className="alert alert-success alert-dismissible" role="status">{notice}<button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setNotice('')} /></div>}
        <ErrorNotice error={error} />
        {loading ? <LoadingLine label="Finding roles" /> : jobs.length === 0 ? (
          <EmptyState title="No roles found" detail="Try another keyword or location. New opportunities arrive all the time." />
        ) : (
          <div className="job-list">
            {jobs.map((job, index) => {
              const applied = appliedIds.has(job.id);
              return (
                <article className="job-card" key={job.id}>
                  <div className="job-card-index">{String(index + 1).padStart(2, '0')}</div>
                  <div className="job-card-main">
                    <div className="job-card-topline"><span>{job.company}</span><span>{dateLabel(job.createdAt)}</span></div>
                    <h2>{job.title}</h2>
                    <div className="job-meta"><span>{job.location}</span>{job.salaryRange && <span>{job.salaryRange}</span>}</div>
                    <p className="job-description">{job.description}</p>
                    <div className="skill-list">{job.skills.split(',').map((skill) => <Badge bg="light" text="dark" key={skill.trim()}>{skill.trim()}</Badge>)}</div>
                  </div>
                  <div className="job-card-action">
                    {isCandidate ? (
                      <Button className={applied ? 'button-applied' : 'button-accent'} disabled={applied} onClick={() => { setSelectedJob(job); setApplyError(null); }}>
                        {applied ? 'Applied' : 'Apply now'}
                      </Button>
                    ) : !user ? <a href="/login" className="text-action">Sign in to apply <span aria-hidden="true">↗</span></a> : <span className="muted-copy">Candidate accounts can apply</span>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
      <Modal show={Boolean(selectedJob)} onHide={() => { setSelectedJob(null); setResume(null); }} centered>
        <Modal.Header closeButton><Modal.Title>Apply to {selectedJob?.company}</Modal.Title></Modal.Header>
        <Form onSubmit={submitApplication}>
          <Modal.Body>
            <div className="eyebrow mb-2">{selectedJob?.title}</div>
            <p className="muted-copy">Attach your resume as a PDF (5 MB maximum).</p>
            <ErrorNotice error={applyError} />
            <Form.Group>
              <Form.Label>Resume PDF</Form.Label>
              <Form.Control type="file" accept="application/pdf,.pdf" required onChange={(event) => setResume(event.target.files?.[0] ?? null)} />
            </Form.Group>
            {resume && resume.size > 5 * 1024 * 1024 && <div className="field-error">This file is larger than 5 MB.</div>}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setSelectedJob(null)}>Cancel</Button>
            <Button type="submit" className="button-ink" disabled={!resume || resume.size > 5 * 1024 * 1024 || applying}>{applying ? 'Sending…' : 'Send application'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}