import { useState, useEffect } from 'react';
import api, { BASE_URL } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function SeekerDashboard() {
  const [applications, setApplications] = useState([]);
  const [savedList, setSavedList] = useState([]);
  const [tab, setTab] = useState('applied');
  const { user, updateSavedJobs } = useAuth();

  useEffect(() => {
    api.get('/applications/my-applications').then((res) => setApplications(res.data));
    api.get('/jobs').then((res) => {
      const bookmarked = res.data.filter((j) => user?.savedJobs?.includes(j._id));
      setSavedList(bookmarked);
    });
  }, [user?.savedJobs]);

  const removeBookmark = async (jobId) => {
    const { data } = await api.post(`/jobs/${jobId}/save`);
    updateSavedJobs(data);
  };

  const badgeStyle = (status) => {
    if (status === 'Shortlisted') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Rejected') return 'bg-rose-100 text-rose-700';
    return 'bg-amber-100 text-amber-700';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Candidate Dashboard</h1>
        <div className="flex gap-2 bg-slate-200/70 p-1 rounded-lg">
          <button
            onClick={() => setTab('applied')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium ${tab === 'applied' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}
          >
            Applied ({applications.length})
          </button>
          <button
            onClick={() => setTab('saved')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium ${tab === 'saved' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600'}`}
          >
            Saved Jobs ({savedList.length})
          </button>
        </div>
      </div>

      {tab === 'applied' ? (
        applications.length === 0 ? (
          <p className="text-slate-500">You haven't applied to any jobs yet.</p>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app._id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-800 text-lg">{app.job?.title || 'Job Removed'}</h3>
                  <p className="text-sm text-slate-600">{app.job?.company} • {app.job?.location} • {app.job?.salary}</p>
                  {app.recruiterNote && (
                    <p className="text-xs bg-slate-50 border border-slate-200 text-slate-700 p-2 rounded mt-2">
                      <strong>Recruiter Note:</strong> {app.recruiterNote}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={`${BASE_URL}${app.resumeUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-indigo-600 underline"
                  >
                    View Resume
                  </a>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${badgeStyle(app.status)}`}>
                    {app.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : savedList.length === 0 ? (
        <p className="text-slate-500">No bookmarked jobs yet.</p>
      ) : (
        <div className="space-y-4">
          {savedList.map((job) => (
            <div key={job._id} className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800">{job.title}</h3>
                <p className="text-sm text-slate-600">{job.company} • {job.location} • {job.salary}</p>
              </div>
              <button
                onClick={() => removeBookmark(job._id)}
                className="text-xs text-rose-600 border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-rose-50"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
