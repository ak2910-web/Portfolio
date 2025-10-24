const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs');
const natural = require('natural');
const compromise = require('compromise');

class ResumeParser {
  constructor() {
    this.skillKeywords = [
      'javascript', 'python', 'java', 'react', 'node.js', 'angular', 'vue.js',
      'html', 'css', 'sql', 'mongodb', 'mysql', 'postgresql', 'redis',
      'aws', 'azure', 'docker', 'kubernetes', 'git', 'jenkins',
      'machine learning', 'ai', 'data science', 'analytics',
      'project management', 'agile', 'scrum', 'leadership',
      'communication', 'teamwork', 'problem solving', 'analytical'
    ];
    
    this.experienceKeywords = [
      'years', 'yr', 'experience', 'exp', 'worked', 'working',
      'senior', 'junior', 'lead', 'manager', 'director', 'head'
    ];
    
    this.educationKeywords = [
      'bachelor', 'master', 'phd', 'degree', 'diploma', 'certification',
      'university', 'college', 'institute', 'school'
    ];
  }

  async parseResume(filePath, mimetype) {
    try {
      let text = '';
      
      if (mimetype === 'application/pdf') {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);
        text = data.text;
      } else if (mimetype.includes('wordprocessingml') || mimetype.includes('msword')) {
        const result = await mammoth.extractRawText({ path: filePath });
        text = result.value;
      } else if (mimetype === 'text/plain') {
        text = fs.readFileSync(filePath, 'utf8');
      }

      return this.extractData(text);
    } catch (error) {
      console.error('Error parsing resume:', error);
      throw new Error('Failed to parse resume file');
    }
  }

  extractData(text) {
    const normalizedText = text.toLowerCase();
    
    return {
      skills: this.extractSkills(normalizedText),
      experience: this.extractExperience(normalizedText),
      education: this.extractEducation(text),
      previousCompanies: this.extractCompanies(normalizedText),
      currentPosition: this.extractCurrentPosition(normalizedText),
      summary: this.extractSummary(text),
      languages: this.extractLanguages(normalizedText),
      certifications: this.extractCertifications(normalizedText)
    };
  }

  extractSkills(text) {
    const foundSkills = [];
    
    this.skillKeywords.forEach(skill => {
      if (text.includes(skill.toLowerCase())) {
        foundSkills.push(skill);
      }
    });

    // Extract additional skills using NLP
    const doc = compromise(text);
    const nouns = doc.nouns().out('array');
    
    // Filter potential technical skills
    const potentialSkills = nouns.filter(noun => 
      noun.length > 2 && 
      !this.isCommonWord(noun) &&
      /^[a-zA-Z]+$/.test(noun)
    );

    return [...new Set([...foundSkills, ...potentialSkills.slice(0, 10)])];
  }

  extractExperience(text) {
    const experienceRegex = /(\d+)\s*(?:years?|yrs?)\s*(?:of\s*)?experience/i;
    const match = text.match(experienceRegex);
    
    if (match) {
      return parseInt(match[1]);
    }

    // Look for seniority indicators
    if (text.includes('senior') || text.includes('lead') || text.includes('manager')) {
      return 5; // Default for senior positions
    }
    
    if (text.includes('junior') || text.includes('entry')) {
      return 1; // Default for junior positions
    }

    return 0;
  }

  extractEducation(text) {
    const education = [];
    const lines = text.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      
      if (this.educationKeywords.some(keyword => line.includes(keyword))) {
        const educationEntry = {
          degree: this.extractDegree(lines[i]),
          institution: this.extractInstitution(lines[i]),
          year: this.extractYear(lines[i])
        };
        
        if (educationEntry.degree || educationEntry.institution) {
          education.push(educationEntry);
        }
      }
    }

    return education;
  }

  extractDegree(line) {
    const degreeRegex = /(bachelor|master|phd|mba|bsc|msc|btech|mtech|diploma)/i;
    const match = line.match(degreeRegex);
    return match ? match[1].toUpperCase() : null;
  }

  extractInstitution(line) {
    const institutionRegex = /(university|college|institute|school)/i;
    const match = line.match(institutionRegex);
    return match ? line.split(match[0])[0].trim() : null;
  }

  extractYear(line) {
    const yearRegex = /(19|20)\d{2}/;
    const match = line.match(yearRegex);
    return match ? parseInt(match[0]) : null;
  }

  extractCompanies(text) {
    const companies = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.length > 3 && line.length < 50) {
        // Simple heuristic for company names
        if (this.looksLikeCompany(line)) {
          companies.push(line.trim());
        }
      }
    }

    return [...new Set(companies)].slice(0, 5);
  }

  looksLikeCompany(line) {
    const companyIndicators = ['inc', 'corp', 'ltd', 'llc', 'company', 'technologies', 'solutions'];
    return companyIndicators.some(indicator => 
      line.toLowerCase().includes(indicator)
    ) || /^[A-Z][a-z]+ [A-Z]/.test(line);
  }

  extractCurrentPosition(text) {
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.length > 5 && line.length < 100) {
        if (this.looksLikePosition(line)) {
          return line.trim();
        }
      }
    }

    return null;
  }

  looksLikePosition(line) {
    const positionKeywords = ['developer', 'engineer', 'manager', 'analyst', 'specialist', 'coordinator'];
    return positionKeywords.some(keyword => 
      line.toLowerCase().includes(keyword)
    );
  }

  extractSummary(text) {
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.length > 50 && line.length < 300) {
        if (this.looksLikeSummary(line)) {
          return line.trim();
        }
      }
    }

    return null;
  }

  looksLikeSummary(line) {
    const summaryKeywords = ['experienced', 'passionate', 'skilled', 'dedicated', 'motivated'];
    return summaryKeywords.some(keyword => 
      line.toLowerCase().includes(keyword)
    );
  }

  extractLanguages(text) {
    const languages = ['english', 'spanish', 'french', 'german', 'chinese', 'japanese', 'hindi'];
    const foundLanguages = [];
    
    languages.forEach(lang => {
      if (text.includes(lang)) {
        foundLanguages.push(lang);
      }
    });

    return foundLanguages;
  }

  extractCertifications(text) {
    const certKeywords = ['certified', 'certification', 'certificate', 'aws', 'google', 'microsoft'];
    const certifications = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (certKeywords.some(keyword => line.toLowerCase().includes(keyword))) {
        certifications.push(line.trim());
      }
    }

    return [...new Set(certifications)].slice(0, 5);
  }

  isCommonWord(word) {
    const commonWords = ['the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    return commonWords.includes(word.toLowerCase());
  }
}

module.exports = new ResumeParser();