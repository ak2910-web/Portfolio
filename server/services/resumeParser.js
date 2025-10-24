const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const natural = require('natural');
const fs = require('fs').promises;

class ResumeParser {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
  }

  async parseResume(filePath, mimeType) {
    try {
      let text = '';
      
      if (mimeType === 'application/pdf') {
        const dataBuffer = await fs.readFile(filePath);
        const data = await pdfParse(dataBuffer);
        text = data.text;
      } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' || 
                 mimeType === 'application/msword') {
        const result = await mammoth.extractRawText({ path: filePath });
        text = result.value;
      } else if (mimeType === 'text/plain') {
        text = await fs.readFile(filePath, 'utf8');
      }

      return this.extractResumeData(text);
    } catch (error) {
      console.error('Resume parsing error:', error);
      throw new Error('Failed to parse resume');
    }
  }

  extractResumeData(text) {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    const resumeData = {
      personalInfo: this.extractPersonalInfo(lines),
      summary: this.extractSummary(lines),
      experience: this.extractExperience(lines),
      education: this.extractEducation(lines),
      skills: this.extractSkills(text),
      certifications: this.extractCertifications(lines),
      projects: this.extractProjects(lines),
      languages: this.extractLanguages(lines)
    };

    // Calculate experience years
    resumeData.experienceYears = this.calculateExperienceYears(resumeData.experience);
    
    // Determine education level
    resumeData.educationLevel = this.determineEducationLevel(resumeData.education);

    return resumeData;
  }

  extractPersonalInfo(lines) {
    const personalInfo = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /(\+?1[-.\s]?)?\(?([0-9]{3})\)?[-.\s]?([0-9]{3})[-.\s]?([0-9]{4})/;
    const linkedinRegex = /linkedin\.com\/in\/[a-zA-Z0-9-]+/i;
    const githubRegex = /github\.com\/[a-zA-Z0-9-]+/i;

    for (let i = 0; i < Math.min(lines.length, 20); i++) {
      const line = lines[i];
      
      if (emailRegex.test(line)) {
        personalInfo.email = line.match(emailRegex)[0];
      }
      if (phoneRegex.test(line)) {
        personalInfo.phone = line.match(phoneRegex)[0];
      }
      if (linkedinRegex.test(line)) {
        personalInfo.linkedin = line.match(linkedinRegex)[0];
      }
      if (githubRegex.test(line)) {
        personalInfo.github = line.match(githubRegex)[0];
      }
      if (!personalInfo.name && line.length > 2 && line.length < 50 && !emailRegex.test(line) && !phoneRegex.test(line)) {
        personalInfo.name = line;
      }
    }

    return personalInfo;
  }

  extractSummary(lines) {
    const summaryKeywords = ['summary', 'objective', 'profile', 'about'];
    let summary = '';
    let inSummary = false;

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      
      if (summaryKeywords.some(keyword => lowerLine.includes(keyword))) {
        inSummary = true;
        continue;
      }
      
      if (inSummary && line.length > 20) {
        summary += line + ' ';
        if (summary.length > 200) break;
      } else if (inSummary && line.length < 10) {
        break;
      }
    }

    return summary.trim();
  }

  extractExperience(lines) {
    const experience = [];
    const expKeywords = ['experience', 'employment', 'work history', 'career'];
    let inExperience = false;
    let currentExp = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lowerLine = line.toLowerCase();

      if (expKeywords.some(keyword => lowerLine.includes(keyword))) {
        inExperience = true;
        continue;
      }

      if (inExperience) {
        // Check if this looks like a job title/company line
        if (this.isJobTitleLine(line)) {
          if (currentExp) {
            experience.push(currentExp);
          }
          currentExp = this.parseJobLine(line);
        } else if (currentExp && line.length > 10) {
          currentExp.description += ' ' + line;
        }
      }
    }

    if (currentExp) {
      experience.push(currentExp);
    }

    return experience;
  }

  isJobTitleLine(line) {
    const titleKeywords = ['developer', 'engineer', 'manager', 'analyst', 'specialist', 'coordinator', 'director', 'lead', 'senior', 'junior'];
    return titleKeywords.some(keyword => line.toLowerCase().includes(keyword)) && line.length < 100;
  }

  parseJobLine(line) {
    const parts = line.split('|').map(p => p.trim());
    return {
      title: parts[0] || '',
      company: parts[1] || '',
      location: parts[2] || '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      skills: []
    };
  }

  extractEducation(lines) {
    const education = [];
    const eduKeywords = ['education', 'academic', 'degree', 'university', 'college', 'bachelor', 'master', 'phd', 'diploma'];
    let inEducation = false;

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      
      if (eduKeywords.some(keyword => lowerLine.includes(keyword))) {
        inEducation = true;
        continue;
      }
      
      if (inEducation && line.length > 5) {
        if (this.isEducationLine(line)) {
          education.push({
            degree: line,
            institution: '',
            field: '',
            graduationYear: '',
            gpa: ''
          });
        }
      }
    }

    return education;
  }

  isEducationLine(line) {
    const eduKeywords = ['bachelor', 'master', 'phd', 'diploma', 'certificate', 'degree'];
    return eduKeywords.some(keyword => line.toLowerCase().includes(keyword));
  }

  extractSkills(text) {
    const commonSkills = [
      'javascript', 'python', 'java', 'react', 'node.js', 'angular', 'vue', 'html', 'css',
      'sql', 'mongodb', 'postgresql', 'aws', 'azure', 'docker', 'kubernetes', 'git',
      'agile', 'scrum', 'project management', 'leadership', 'communication', 'problem solving'
    ];

    const skills = [];
    const lowerText = text.toLowerCase();

    for (const skill of commonSkills) {
      if (lowerText.includes(skill)) {
        skills.push(skill);
      }
    }

    return [...new Set(skills)]; // Remove duplicates
  }

  extractCertifications(lines) {
    const certifications = [];
    const certKeywords = ['certification', 'certificate', 'certified', 'license', 'credential'];

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      if (certKeywords.some(keyword => lowerLine.includes(keyword))) {
        certifications.push({
          name: line,
          issuer: '',
          date: '',
          expiry: ''
        });
      }
    }

    return certifications;
  }

  extractProjects(lines) {
    const projects = [];
    const projectKeywords = ['project', 'portfolio', 'github', 'repository'];
    let inProjects = false;

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      
      if (projectKeywords.some(keyword => lowerLine.includes(keyword))) {
        inProjects = true;
        continue;
      }
      
      if (inProjects && line.length > 5) {
        projects.push({
          name: line,
          description: '',
          technologies: [],
          url: '',
          startDate: '',
          endDate: ''
        });
      }
    }

    return projects;
  }

  extractLanguages(lines) {
    const languages = [];
    const langKeywords = ['language', 'languages', 'fluent', 'native', 'bilingual'];

    for (const line of lines) {
      const lowerLine = line.toLowerCase();
      if (langKeywords.some(keyword => lowerLine.includes(keyword))) {
        const parts = line.split(':');
        if (parts.length > 1) {
          languages.push({
            name: parts[0].trim(),
            proficiency: parts[1].trim()
          });
        }
      }
    }

    return languages;
  }

  calculateExperienceYears(experience) {
    let totalYears = 0;
    const currentYear = new Date().getFullYear();

    for (const exp of experience) {
      if (exp.startDate) {
        const startYear = parseInt(exp.startDate) || currentYear;
        const endYear = exp.current ? currentYear : (parseInt(exp.endDate) || currentYear);
        totalYears += Math.max(0, endYear - startYear);
      }
    }

    return totalYears;
  }

  determineEducationLevel(education) {
    if (education.some(edu => edu.degree.toLowerCase().includes('phd') || edu.degree.toLowerCase().includes('doctorate'))) {
      return 'PhD';
    }
    if (education.some(edu => edu.degree.toLowerCase().includes('master'))) {
      return 'Masters';
    }
    if (education.some(edu => edu.degree.toLowerCase().includes('bachelor'))) {
      return 'Bachelors';
    }
    if (education.some(edu => edu.degree.toLowerCase().includes('associate'))) {
      return 'Associates';
    }
    return 'High School';
  }
}

module.exports = new ResumeParser();