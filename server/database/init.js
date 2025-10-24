const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'resume_shortlisting.db');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          name TEXT NOT NULL,
          role TEXT DEFAULT 'recruiter',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Job postings table
      db.run(`
        CREATE TABLE IF NOT EXISTS jobs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          requirements TEXT NOT NULL,
          location TEXT,
          salary_range TEXT,
          company TEXT NOT NULL,
          status TEXT DEFAULT 'active',
          created_by INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users (id)
        )
      `);

      // Resumes table
      db.run(`
        CREATE TABLE IF NOT EXISTS resumes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT NOT NULL,
          original_name TEXT NOT NULL,
          file_path TEXT NOT NULL,
          file_size INTEGER NOT NULL,
          file_type TEXT NOT NULL,
          parsed_content TEXT,
          extracted_text TEXT,
          skills TEXT,
          experience_years INTEGER,
          education TEXT,
          contact_info TEXT,
          job_id INTEGER,
          uploaded_by INTEGER,
          status TEXT DEFAULT 'pending',
          score REAL DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (job_id) REFERENCES jobs (id),
          FOREIGN KEY (uploaded_by) REFERENCES users (id)
        )
      `);

      // Shortlisting table
      db.run(`
        CREATE TABLE IF NOT EXISTS shortlist (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          resume_id INTEGER NOT NULL,
          job_id INTEGER NOT NULL,
          score REAL NOT NULL,
          status TEXT DEFAULT 'pending',
          notes TEXT,
          shortlisted_by INTEGER,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (resume_id) REFERENCES resumes (id),
          FOREIGN KEY (job_id) REFERENCES jobs (id),
          FOREIGN KEY (shortlisted_by) REFERENCES users (id),
          UNIQUE(resume_id, job_id)
        )
      `);

      // Skills table for better matching
      db.run(`
        CREATE TABLE IF NOT EXISTS skills (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL,
          category TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Insert default skills
      const defaultSkills = [
        'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'MongoDB',
        'AWS', 'Docker', 'Kubernetes', 'Git', 'Agile', 'Scrum', 'Machine Learning',
        'Data Analysis', 'Project Management', 'Leadership', 'Communication',
        'Problem Solving', 'Teamwork', 'Time Management', 'Critical Thinking'
      ];

      const insertSkill = db.prepare('INSERT OR IGNORE INTO skills (name, category) VALUES (?, ?)');
      defaultSkills.forEach(skill => {
        insertSkill.run(skill, 'Technical');
      });
      insertSkill.finalize();

      // Create indexes for better performance
      db.run('CREATE INDEX IF NOT EXISTS idx_resumes_job_id ON resumes(job_id)');
      db.run('CREATE INDEX IF NOT EXISTS idx_resumes_status ON resumes(status)');
      db.run('CREATE INDEX IF NOT EXISTS idx_shortlist_job_id ON shortlist(job_id)');
      db.run('CREATE INDEX IF NOT EXISTS idx_shortlist_status ON shortlist(status)');

      console.log('Database tables created successfully');
      resolve();
    });
  });
};

const getDatabase = () => db;

module.exports = { initDatabase, getDatabase };