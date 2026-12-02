const Application = require('../models/Application');

exports.applyJob = async (req, res) => {
  try {
    const jobId = req.params.jobId;
    if (!req.file) return res.status(400).json({ message: 'Please upload a PDF resume' });

    const alreadyApplied = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (alreadyApplied) return res.status(400).json({ message: 'You have already applied to this job' });

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resumeUrl: `/uploads/${req.file.filename}`
    });
    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location jobType salary')
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getJobApplicants = async (req, res) => {
  try {
    const apps = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email skills')
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNote } = req.body;
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status, recruiterNote: recruiterNote || '' },
      { new: true }
    );
    res.json(app);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
