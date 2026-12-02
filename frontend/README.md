# Jobridge — Job Portal & Recruitment Management System (MERN Stack)

A full-stack recruitment platform connecting job seekers with employers, built with **MongoDB, Express.js, React, and Node.js**.

## Key Features
- **Role-Based Authentication (JWT):** Separate registration, login, and protected routes for **Job Seekers** and **Recruiters**.
- **Recruiter Job Management:** Post, edit, and delete job openings with required skill tags.
- **Multi-Filter Job Search:** Filter openings in real time by keyword (title/company), location, and job type (`Full-Time`, `Part-Time`, `Internship`, `Remote`).
- **Resume Upload & Duplicate Guard:** Job seekers upload PDF resumes (handled via `multer`) and are prevented from submitting duplicate applications.
- **Applicant Tracking & Notes:** Recruiters review resumes and update application status (`Pending`, `Shortlisted`, `Rejected`) with custom interview notes visible to candidates.
- **Skill-Match Score & Bookmarks:** Automatically computes skill compatibility percentage between a candidate's profile and job requirements, alongside a saved jobs tracker.

## Setup & Installation

### 1. Backend
```bash
cd backend
npm install
# Copy .env.example to .env and configure MONGO_URI and JWT_SECRET
node seed.js   # Populates 5 sample jobs and demo recruiter (recruiter@demo.com / 123456)
npm run dev