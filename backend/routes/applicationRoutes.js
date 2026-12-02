const express = require('express');
const router = express.Router();
const { applyJob, getMyApplications, getJobApplicants, updateApplicationStatus } = require('../controllers/applicationController');
const { protect, recruiterOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.post('/apply/:jobId', protect, upload.single('resume'), applyJob);
router.get('/my-applications', protect, getMyApplications);
router.get('/job/:jobId', protect, recruiterOnly, getJobApplicants);
router.patch('/:id/status', protect, recruiterOnly, updateApplicationStatus);

module.exports = router;
