const express = require('express');
const router = express.Router();
const { getJobs, getMyJobs, createJob, updateJob, deleteJob, toggleSaveJob } = require('../controllers/jobController');
const { protect, recruiterOnly } = require('../middleware/authMiddleware');

router.get('/', getJobs);
router.get('/my-jobs', protect, recruiterOnly, getMyJobs);
router.post('/', protect, recruiterOnly, createJob);
router.put('/:id', protect, recruiterOnly, updateJob);
router.delete('/:id', protect, recruiterOnly, deleteJob);
router.post('/:id/save', protect, toggleSaveJob);

module.exports = router;
