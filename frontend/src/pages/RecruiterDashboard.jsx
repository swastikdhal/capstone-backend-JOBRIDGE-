import { useState, useEffect } from 'react';
import api, { BASE_URL } from '../utils/api';
import { Trash2, Users, Plus, Pencil, X } from 'lucide-react';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [editingJobId, setEditingJobId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    location: '',
    jobType: 'Full-Time',
    salary: '',
    description: '',
    requirements: ''
  });

  const loadMyJobs = async () => {
    const { data } = await api.get('/jobs/my-jobs');
    setJobs(data);
  };

  useEffect(() => {
    loadMyJobs();
  }, []);

  const resetForm = () => {
    setEditingJobId(null);
    setForm({ title: '', location: '', jobType: 'Full-Time', salary: '', description: '', requirements: '' });
  };

  const startEdit = (job) => {
    setEditingJobId(job._id);
    setForm({
      title: job.title,
      location: job.location,
      jobType: job.jobType,
      salary: job.salary,
      description: job.description,
      requirements: job.requirements?.join(', ') || ''
    });
  };

  const handleSubmitJob = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      requirements: form.requirements.split(',').map((r) => r.trim()).filter(Boolean)
    };
    if (editingJobId) {
      await api.put(`/jobs/${editingJobId}`, payload);
    } else {
      await api.post('/jobs', payload);
    }
    resetForm();
    loadMyJobs();
  };

  const handleDeleteJob = async (id) => {
    await api.delete(`/jobs/${id}`);
    if (selectedJobId === id) setSelectedJobId(null);
    if (editingJobId === id) resetForm();
    loadMyJobs();
  };

  const viewApplicants = async (jobId) => {
    setSelectedJobId(jobId);
    const { data } = await api.get(`/applications/job/${jobId}`);
    setApplicants(data);
  };

  const updateStatus = async (appId, status) => {
    const recruiterNote = prompt('Optional note for applicant (e.g., Interview on Friday 11 AM):') || '';
    await api.patch(`/applications/${appId}/status`, { status, recruiterNote });
    viewApplicants(selectedJobId);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Active Job Postings</p>
          <p className="text-3xl font-bold text-slate-800">{jobs.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Selected Job Applicants</p>
          <p className="text-3xl font-bold text-indigo-600">{applicants.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-sm text-slate-500">Shortlisted (Current View)</p>
          <p className="text-3xl font-bold text-emerald-600">
            {applicants.filter((a) => a.status === 'Shortlisted').length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-xl border border-slate-200 h-fit">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              {editingJobId ? <Pencil className="w-5 h-5 text-amber-600" /> : <Plus className="w-5 h-5 text-indigo-600" />}
              {editingJobId ? 'Edit Job Opening' : 'Post New Job'}
            </h2>
            {editingJobId && (
              <button onClick={resetForm} className="text-xs text-slate-500 flex items-center gap-1 hover:text-slate-800">
                <X className="w-4 h-4" /> Cancel
              </button>
            )}
          </div>
          <form onSubmit={handleSubmitJob} className="space-y-3">
            <input
              type="text"
              placeholder="Job Title (e.g., MERN Developer)"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Location (e.g., Bengaluru / Remote)"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <select
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="Full-Time">Full-Time</option>
              <option value="Part-Time">Part-Time</option>
              <option value="Internship">Internship</option>
              <option value="Remote">Remote</option>
            </select>
            <input
              type="text"
              placeholder="Salary Package (e.g., ?8-12 LPA)"
              required
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Required Skills (comma separated)"
              required
              value={form.requirements}
              onChange={(e) => setForm({ ...form, requirements: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <textarea
              placeholder="Job Description..."
              required
              rows="3"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button className={`w-full text-white py-2.5 rounded-lg font-medium text-sm ${editingJobId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
              {editingJobId ? 'Save Changes' : 'Publish Opening'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Your Posted Openings</h2>
            <div className="space-y-3">
              {jobs.map((job) => (
                <div key={job._id} className="border border-slate-200 rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-slate-800">{job.title}</h3>
                    <p className="text-xs text-slate-500">{job.location} • {job.jobType} • {job.salary}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => viewApplicants(job._id)}
                      className="flex items-center gap-1 text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-100"
                    >
                      <Users className="w-4 h-4" /> Applicants
                    </button>
                    <button
                      onClick={() => startEdit(job)}
                      className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg"
                      title="Edit Job"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job._id)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                      title="Delete Job"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedJobId && (
            <div className="bg-white p-6 rounded-xl border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Applicants for Selected Job</h2>
              {applicants.length === 0 ? (
                <p className="text-sm text-slate-500">No applications received yet.</p>
              ) : (
                <div className="space-y-3">
                  {applicants.map((app) => (
                    <div key={app._id} className="border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="font-bold text-slate-800">{app.applicant?.name}</p>
                        <p className="text-xs text-slate-500">{app.applicant?.email}</p>
                        <p className="text-xs text-indigo-600 mt-1">
                          Skills: {app.applicant?.skills?.join(', ') || 'None listed'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={`${BASE_URL}${app.resumeUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs bg-slate-100 px-3 py-1.5 rounded-lg font-medium text-slate-700"
                        >
                          PDF Resume
                        </a>
                        <button
                          onClick={() => updateStatus(app._id, 'Shortlisted')}
                          className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-medium"
                        >
                          Shortlist
                        </button>
                        <button
                          onClick={() => updateStatus(app._id, 'Rejected')}
                          className="text-xs bg-rose-600 text-white px-3 py-1.5 rounded-lg font-medium"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
