const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');

dotenv.config();

const seedData = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const hashedPassword = await bcrypt.hash('123456', 10);
  const recruiter = await User.findOneAndUpdate(
    { email: 'recruiter@demo.com' },
    {
      name: 'Aarav Sharma',
      email: 'recruiter@demo.com',
      password: hashedPassword,
      role: 'recruiter',
      companyName: 'TechNova India'
    },
    { upsert: true, new: true }
  );

  const sampleJobs = [
    {
      title: 'Full Stack MERN Developer',
      company: 'TechNova India',
      location: 'Bengaluru',
      jobType: 'Full-Time',
      salary: '?10 - 14 LPA',
      description: 'Build scalable web platforms using MongoDB, Express, React, and Node.js.',
      requirements: ['React', 'Node.js', 'MongoDB', 'Express'],
      createdBy: recruiter._id
    },
    {
      title: 'Frontend React Engineer',
      company: 'PixelCraft Labs',
      location: 'Remote',
      jobType: 'Remote',
      salary: '?8 - 11 LPA',
      description: 'Develop responsive user interfaces with React, Tailwind CSS, and REST APIs.',
      requirements: ['React', 'JavaScript', 'Tailwind CSS'],
      createdBy: recruiter._id
    },
    {
      title: 'Backend Node.js Intern',
      company: 'CloudScale Systems',
      location: 'Delhi NCR',
      jobType: 'Internship',
      salary: '?25,000 / month',
      description: 'Assist in designing RESTful APIs, JWT authentication, and database schemas.',
      requirements: ['Node.js', 'Express', 'MongoDB'],
      createdBy: recruiter._id
    },
    {
      title: 'Python Data Analyst',
      company: 'FinMetric Analytics',
      location: 'Mumbai',
      jobType: 'Full-Time',
      salary: '?9 - 12 LPA',
      description: 'Analyze financial datasets using Python, Pandas, and Scikit-Learn.',
      requirements: ['Python', 'SQL', 'Data Analysis'],
      createdBy: recruiter._id
    },
    {
      title: 'Junior Software Developer',
      company: 'NextGen Solutions',
      location: 'Hyderabad',
      jobType: 'Full-Time',
      salary: '?6 - 8.5 LPA',
      description: 'Work across the full web stack to ship customer-facing features.',
      requirements: ['JavaScript', 'HTML', 'CSS', 'React'],
      createdBy: recruiter._id
    }
  ];

  await Job.insertMany(sampleJobs);
  console.log('Demo recruiter (recruiter@demo.com / 123456) and 5 jobs seeded!');
  process.exit();
};

seedData();
