const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

const User = require('./models/User');
const Company = require('./models/Company');
const Job = require('./models/Job');
const CandidateProfile = require('./models/CandidateProfile');

dotenv.config({ path: path.join(__dirname, '.env') });

const seedDatabase = async () => {
  try {
    await connectDB();

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('Database already has an admin user. Skipping seed to avoid duplicates.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Password@123', salt);

    const admin = await User.create({
      name: 'Platform Admin',
      email: 'admin@hiresphere.com',
      passwordHash,
      role: 'admin',
      status: 'active',
    });

    const recruiter = await User.create({
      name: 'Riya Sharma',
      email: 'recruiter@techpulse.com',
      passwordHash,
      role: 'recruiter',
      status: 'active',
    });

    const candidate = await User.create({
      name: 'Aarav Mehta',
      email: 'candidate@hiresphere.com',
      passwordHash,
      role: 'candidate',
      status: 'active',
    });

    const profile = new CandidateProfile({
      userId: candidate._id,
      phone: '+91 9876543210',
      location: 'Bengaluru, India',
      headline: 'MERN Stack Developer (Fresher)',
      bio: 'Passionate computer science graduate building clean full-stack web apps with React, Redux Toolkit, Node.js, and MongoDB.',
      skills: ['JavaScript', 'React', 'Redux', 'Node.js', 'Express', 'MongoDB', 'Bootstrap', 'CSS'],
      education: [
        {
          institution: 'National Institute of Technology',
          degree: 'B.Tech',
          fieldOfStudy: 'Computer Science',
          startYear: '2022',
          endYear: '2026',
          grade: '8.6 CGPA',
        },
      ],
      projects: [
        {
          title: 'TaskFlow Manager',
          description: 'Full-stack task board with JWT authentication and REST APIs.',
          techStack: 'React, Node.js, Express, MongoDB',
        },
      ],
      profileLinks: {
        linkedin: 'https://linkedin.com/in/aarav-mehta',
        github: 'https://github.com/aarav-mehta',
      },
    });
    profile.calculateCompletion();
    await profile.save();

    const company = await Company.create({
      name: 'TechPulse Solutions',
      description: 'Product engineering company building scalable SaaS platforms for modern teams.',
      industry: 'Information Technology',
      location: 'Bengaluru, India',
      website: 'https://techpulse.example.com',
      recruiterId: recruiter._id,
      verificationStatus: 'approved',
    });

    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);

    await Job.insertMany([
      {
        title: 'Junior MERN Stack Developer',
        description: 'Build responsive frontend modules with React & Redux Toolkit and REST APIs with Express & MongoDB.',
        responsibilities: 'Develop UI components, integrate REST APIs, write clean MongoDB schemas.',
        qualifications: 'B.Tech/MCA/BCA in CS or equivalent practical project experience.',
        jobType: 'Full-Time',
        experienceLevel: 'Fresher',
        salaryMin: 400000,
        salaryMax: 650000,
        salaryRange: '4,00,000 - 6,50,000 INR/yr',
        requiredSkills: ['JavaScript', 'React', 'Redux', 'Node.js', 'Express', 'MongoDB', 'Bootstrap'],
        location: 'Bengaluru, India',
        deadline: nextMonth,
        vacancyCount: 3,
        companyId: company._id,
        recruiterId: recruiter._id,
      },
      {
        title: 'Frontend React Intern',
        description: 'Work alongside senior UI engineers on dashboards, forms, and reusable Bootstrap components.',
        responsibilities: 'Build reusable React components, manage state with Redux Toolkit, fix UI bugs.',
        qualifications: 'Strong fundamentals in HTML, CSS, JavaScript, and React.',
        jobType: 'Internship',
        experienceLevel: 'Fresher',
        salaryMin: 180000,
        salaryMax: 240000,
        salaryRange: '15,000 - 20,000 INR/month',
        requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React', 'Bootstrap', 'Git'],
        location: 'Remote',
        deadline: nextMonth,
        vacancyCount: 2,
        companyId: company._id,
        recruiterId: recruiter._id,
      },
    ]);

    console.log('Seed completed successfully!');
    console.log(`Admin: ${admin.email} / Password@123`);
    console.log(`Recruiter: ${recruiter.email} / Password@123`);
    console.log(`Candidate: ${candidate.email} / Password@123`);
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
