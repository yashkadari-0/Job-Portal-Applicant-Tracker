import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Form, Modal } from 'react-bootstrap';
import api from '../api/axios.js';
import { EmptyState, ErrorNotice, LoadingLine, PageHeading } from '../components/Feedback.jsx';

const statuses = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'REJECTED', 'HIRED'];

function countOf(job) {
  return Number(job.applicantCount ?? job.applicantcount ?? 0);
}

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showPost, setShowPost] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState({ title: '', company: '', location: '', skills: '', salaryRange: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [applicantsLoading, setApplicantsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');

  async function loadJobs() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/api/jobs/my-jobs');
      setJobs(data);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadJobs(); }, []);

  const totalApplicants = useMemo(() => jobs.reduce((total, job) => total + countOf(job), 0), [jobs]);
  const averageApplicants = jobs.length ? (totalApplicants / jobs.length).toFixed(1) : '0';

  async function postJob(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      const payload = { ...form, salaryRange: form.salaryRange || null };
      if (editingJob) {
        await api.put(`/api/jobs/${editingJob.id}`, payload);
      } else {
        await api.post('/api/jobs', payload);
      }
      setShowPost(false);
      setEditingJob(null);
      setForm({ title: '', company: '', location: '', skills: '', salaryRange: '', description: '' });
      setNotice(editingJob ? 'Your job listing has been updated.' : 'Your role is now live on the job board.');
      await loadJobs();
    } catch (requestError) {
      setFormError(requestError);
    } finally {
      setSubmitting(false);
    }
  }

  function editJob(job) {
    setEditingJob(job);
    setForm({
      title: job.title || '',
      company: job.company || '',
      location: job.location || '',
      skills: job.skills || '',
      salaryRange: job.salaryRange || '',
      description: job.description || '',
    });
    setFormError(null);
    setShowPost(true);
  }

  async function deleteJob(job) {
    if (!window.confirm(`Delete “${job.title}”? This cannot be undone.`)) return;
    setError(null);
    try {
      await api.delete(`/api/jobs/${job.id}`);
      setJobs((current) => current.filter((item) => item.id !== job.id));
      setNotice('Job listing deleted.');
    } catch (requestError) {
      setError(requestError);
    }
  }

  async function openApplicants(job) {
    setSelectedJob(job);
    setApplicantsLoading(true);
    setApplications([]);
    setError(null);
    try {
      const { data } = await api.get(`/api/applications/job/${job.id}`);
      setApplications(data);
    } catch (requestError) {
      setError(requestError);
    } finally {
      setApplicantsLoading(false);
    }
  }

  async function updateStatus(applicationId, status) {
    try {
      const { data } = await api.patch(`/api/applications/${applicationId}/status`, { status });
      setApplications((current) => current.map((application) => application.id === applicationId ? data : application));
      setNotice('Applicant status updated.');
    } catch (requestError) {
      setError(requestError);
    }
  }

  async function downloadResume(applicationId) {
    try {
      const { data, headers } = await api.get(`/api/applications/${applicationId}/resume`, { responseType: 'blob' });
      const objectUrl = URL.createObjectURL(data);
      const anchor = document.createElement('a');
      const disposition = headers['content-disposition'] || '';
      anchor.href = objectUrl;
      anchor.download = disposition.match(/filename="?([^";]+)"?/i)?.[1] || `resume-${applicationId}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (requestError) {
      setError(requestError);
    }
  }

  return (
    <div className="page-shell dashboard-page recruiter-page">
      <PageHeading eyebrow="Recruiter workspace" title="Build your team." detail="A clear view of your open roles and the people behind each application." action={<Button className="button-ink" onClick={() => { setEditingJob(null); setForm({ title: '', company: '', location: '', skills: '', salaryRange: '', description: '' }); setFormError(null); setShowPost(true); }}>＋ Post a job</Button>} />
      {notice && <div className="alert alert-success alert-dismissible" role="status">{notice}<button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setNotice('')} /></div>}
      <ErrorNotice error={error} />
      <div className="analytics-grid">
        <div className="metric-cell"><span className="summary-label">Open roles</span><strong>{jobs.length}</strong><span className="metric-foot">Currently published</span></div>
        <div className="metric-cell metric-highlight"><span className="summary-label">Applicants</span><strong>{totalApplicants}</strong><span className="metric-foot">Across all your roles</span></div>
        <div className="metric-cell"><span className="summary-label">Average per role</span><strong>{averageApplicants}</strong><span className="metric-foot">Applicants per opening</span></div>
      </div>
      <div className="section-heading"><div><div className="eyebrow">Your openings</div><h2>Posted jobs</h2></div><span className="section-count">{jobs.length} total</span></div>
      {loading ? <LoadingLine label="Loading roles" /> : jobs.length === 0 ? (
        <EmptyState title="Your first role starts here" detail="Post an opening and the right people can start finding you." />
      ) : (
        <div className="recruiter-job-list">
          {jobs.map((job) => (
            <article className="recruiter-job-row" key={job.id}>
              <div className="recruiter-job-info"><h3>{job.title}</h3><p>{job.company} <span>·</span> {job.location}</p></div>
              <div className="recruiter-job-skills">{job.skills}</div>
              <div className="recruiter-applicant-count"><strong>{countOf(job)}</strong><span>applicants</span></div>
              <div className="recruiter-job-actions">
                <Button variant="outline-dark" size="sm" onClick={() => openApplicants(job)}>Applicants <span aria-hidden="true">↗</span></Button>
                <Button variant="outline-secondary" size="sm" aria-label={`Edit ${job.title}`} onClick={() => editJob(job)}>Edit</Button>
                <Button variant="outline-danger" size="sm" aria-label={`Delete ${job.title}`} onClick={() => deleteJob(job)}>Delete</Button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Modal show={showPost} onHide={() => { setShowPost(false); setEditingJob(null); }} centered size="lg">
        <Modal.Header closeButton><Modal.Title>{editingJob ? 'Edit job listing' : 'Post a new role'}</Modal.Title></Modal.Header>
        <Form onSubmit={postJob}>
          <Modal.Body>
            <ErrorNotice error={formError} />
            <div className="modal-form-grid">
              <Form.Group><Form.Label>Job title</Form.Label><Form.Control required maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></Form.Group>
              <Form.Group><Form.Label>Company</Form.Label><Form.Control required maxLength={160} value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} /></Form.Group>
              <Form.Group><Form.Label>Location</Form.Label><Form.Control required maxLength={160} placeholder="City or remote" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></Form.Group>
              <Form.Group><Form.Label>Salary range</Form.Label><Form.Control maxLength={100} placeholder="e.g. $90k–$120k" value={form.salaryRange} onChange={(event) => setForm({ ...form, salaryRange: event.target.value })} /></Form.Group>
              <Form.Group className="grid-span"><Form.Label>Skills</Form.Label><Form.Control required maxLength={500} placeholder="Separate skills with commas" value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} /></Form.Group>
              <Form.Group className="grid-span"><Form.Label>Description</Form.Label><Form.Control as="textarea" rows={5} required maxLength={10000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></Form.Group>
            </div>
          </Modal.Body>
          <Modal.Footer><Button variant="outline-secondary" onClick={() => { setShowPost(false); setEditingJob(null); }}>Cancel</Button><Button type="submit" className="button-ink" disabled={submitting}>{submitting ? 'Saving…' : editingJob ? 'Save changes' : 'Publish role'}</Button></Modal.Footer>
        </Form>
      </Modal>
      <Modal show={Boolean(selectedJob)} onHide={() => { setSelectedJob(null); setError(null); }} centered size="lg">
        <Modal.Header closeButton><Modal.Title>Applicants · {selectedJob?.title}</Modal.Title></Modal.Header>
        <Modal.Body className="applicants-modal-body">
          <ErrorNotice error={error} />
          {applicantsLoading ? <LoadingLine label="Loading applicants" /> : applications.length === 0 ? <EmptyState title="No applicants yet" detail="Applications for this role will appear here." /> : (
            <div className="applicant-list">
              {applications.map((application) => (
                <article className="applicant-row" key={application.id}>
                  <div className="applicant-avatar">{application.candidateName?.slice(0, 1).toUpperCase()}</div>
                  <div className="applicant-identity"><strong>{application.candidateName}</strong><span>{application.candidateEmail}</span><small>Applied {new Date(application.appliedAt).toLocaleDateString()}</small></div>
                  <Button size="sm" variant="outline-dark" onClick={() => downloadResume(application.id)}>↓ Resume PDF</Button>
                  <Form.Select aria-label={`Status for ${application.candidateName}`} value={application.status} onChange={(event) => updateStatus(application.id, event.target.value)}>
                    {statuses.map((status) => <option value={status} key={status}>{status.replace('_', ' ')}</option>)}
                  </Form.Select>
                </article>
              ))}
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}