import { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Bookmark, Upload, CheckCircle } from 'lucide-react';

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('All');
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [message, setMessage] = useState('');
  const { user, updateSavedJobs } = useAuth();

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs', { params: { keyword, location, jobType } });
      setJobs(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [jobType]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const calculateMatch = (requirements = []) => {
    if (!user || user.role !== 'seeker' || !user.skills?.length || !requirements.length) return null;
    const userSkills = user.skills.map((s) => s.toLowerCase());
    const matched = requirements.filter((req) => userSkills.includes(req.toLowerCase()));
    return Math.round((matched.length / requirements.length) * 100);
  };

  const handleSave = async (jobId) => {
    if (!user) return alert('Please login as a Job Seeker to save jobs');
    const { data } = await api.post(`/jobs/${jobId}/save`);
    updateSavedJobs(data);
  };

  const handleApply = async (e, jobId) => {
    e.preventDefault();
    if (!resumeFile) return alert('Please select a PDF resume');
    const formData = new FormData();
    formData.append('resume', resumeFile);
    try {
      await api.post(`/applications/apply/${jobId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage('Application submitted successfully!');
      setApplyingJobId(null);
      setResumeFile(null);
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to apply');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="bg-indigo-600 text-white rounded-2xl p-8 mb-8">
        <h1 className="text-3xl font-bold mb-2">Find Your Next Opportunity</h1>
        <p className="text-indigo-100 mb-6">Search roles, filter by type, and apply with your PDF resume.</p>

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white p-3 rounded-xl text-slate-800">
          <div className="flex items-center gap-2 px-3 border-b md:border-b-0 md:border-r border-slate-200">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Job title or company..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full py-2 focus:outline-none text-sm"
            />
          </div>
          <div className="flex items-center gap-2 px-3 border-b md:border-b-0 md:border-r border-slate-200">
            <MapPin className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Location (e.g., Delhi, Remote)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full py-2 focus:outline-none text-sm"
            />
          </div>
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value)}
            className="px-3 py-2 text-sm bg-transparent focus:outline-none"
          >
            <option value="All">All Job Types</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Internship">Internship</option>
            <option value="Remote">Remote</option>
          </select>
          <button className="bg-indigo-600 text-white font-medium py-2.5 px-6 rounded-lg hover:bg-indigo-700 text-sm">
            Search Jobs
          </button>
        </form>
      </div>

      {message && (
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 p-4 rounded-xl mb-6">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {jobs.map((job) => {
          const matchScore = calculateMatch(job.requirements);
          const isSaved = user?.savedJobs?.includes(job._id);

          return (
            <div key={job._id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">{job.title}</h3>
                    <p className="text-sm font-medium text-indigo-600">{job.company} • {job.location}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {matchScore !== null && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                        {matchScore}% Skill Match
                      </span>
                    )}
                    {user?.role === 'seeker' && (
                      <button
                        onClick={() => handleSave(job._id)}
                        className={`p-2 rounded-lg border ${isSaved ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-slate-200 text-slate-400 hover:text-slate-600'}`}
                        title="Bookmark Job"
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 my-3">
                  <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">{job.jobType}</span>
                  <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">{job.salary}</span>
                </div>

                <p className="text-sm text-slate-600 mb-4 line-clamp-2">{job.description}</p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {job.requirements?.map((skill, idx) => (
                    <span key={idx} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {user?.role === 'seeker' && (
                <div className="pt-3 border-t border-slate-100">
                  {applyingJobId === job._id ? (
                    <form onSubmit={(e) => handleApply(e, job._id)} className="space-y-3">
                      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer border border-dashed border-slate-300 p-2.5 rounded-lg">
                        <Upload className="w-4 h-4 text-indigo-600" />
                        <span>{resumeFile ? resumeFile.name : 'Choose PDF Resume (Max 5MB)'}</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) => setResumeFile(e.target.files[0])}
                          className="hidden"
                        />
                      </label>
                      <div className="flex gap-2">
                        <button type="submit" className="bg-indigo-600 text-white text-xs px-4 py-2 rounded-lg font-medium">
                          Submit Application
                        </button>
                        <button
                          type="button"
                          onClick={() => { setApplyingJobId(null); setResumeFile(null); }}
                          className="text-xs text-slate-500 px-3 py-2"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <button
                      onClick={() => setApplyingJobId(job._id)}
                      className="w-full bg-indigo-600 text-white text-sm font-medium py-2 rounded-lg hover:bg-indigo-700"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
