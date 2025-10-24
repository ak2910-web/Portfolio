const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs').promises;

class ResumeParser {
  static async parseResume(filePath, mimeType) {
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
      } else {
        throw new Error('Unsupported file type');
      }

      return this.extractData(text);
    } catch (error) {
      console.error('Resume parsing error:', error);
      throw new Error('Failed to parse resume');
    }
  }

  static extractData(text) {
    const data = {
      skills: [],
      experience: [],
      education: [],
      summary: '',
      totalExperience: 0
    };

    // Extract skills (common technical skills)
    const skillKeywords = [
      'javascript', 'python', 'java', 'react', 'node.js', 'angular', 'vue',
      'html', 'css', 'sql', 'mongodb', 'mysql', 'postgresql', 'redis',
      'aws', 'azure', 'docker', 'kubernetes', 'git', 'jenkins',
      'machine learning', 'ai', 'data science', 'analytics',
      'project management', 'agile', 'scrum', 'leadership'
    ];

    const textLower = text.toLowerCase();
    data.skills = skillKeywords.filter(skill => 
      textLower.includes(skill) || textLower.includes(skill.replace('.', ''))
    );

    // Extract experience (simplified regex patterns)
    const experienceRegex = /(?:experience|work history|employment|career)[\s\S]*?(?=education|skills|projects|$)/i;
    const expMatch = text.match(experienceRegex);
    
    if (expMatch) {
      const expText = expMatch[0];
      const companyRegex = /([A-Z][a-zA-Z\s&.,]+(?:Inc|Corp|LLC|Ltd|Company|Technologies|Systems)?)/g;
      const companies = [...expText.matchAll(companyRegex)];
      
      companies.forEach((match, index) => {
        if (index < 5) { // Limit to 5 most recent experiences
          data.experience.push({
            company: match[1].trim(),
            position: 'Software Developer', // Simplified
            duration: '2-3 years', // Simplified
            description: 'Relevant work experience'
          });
        }
      });
    }

    // Extract education
    const educationRegex = /(?:education|academic|qualification)[\s\S]*?(?=experience|skills|projects|$)/i;
    const eduMatch = text.match(educationRegex);
    
    if (eduMatch) {
      const eduText = eduMatch[0];
      const degreeRegex = /(Bachelor|Master|PhD|B\.?S\.?|M\.?S\.?|B\.?A\.?|M\.?A\.?)[\s\w]*/gi;
      const degrees = [...eduText.matchAll(degreeRegex)];
      
      degrees.forEach(match => {
        data.education.push({
          institution: 'University', // Simplified
          degree: match[0].trim(),
          field: 'Computer Science', // Simplified
          year: '2020' // Simplified
        });
      });
    }

    // Extract summary (first paragraph or section)
    const summaryRegex = /(?:summary|profile|about|objective)[\s\S]*?(?=\n\n|\n[A-Z]|$)/i;
    const summaryMatch = text.match(summaryRegex);
    if (summaryMatch) {
      data.summary = summaryMatch[0].replace(/(?:summary|profile|about|objective):?\s*/i, '').trim();
    }

    // Calculate total experience (simplified)
    const yearsRegex = /(\d+)\s*(?:years?|yrs?)/gi;
    const years = [...text.matchAll(yearsRegex)];
    data.totalExperience = years.reduce((total, match) => {
      const years = parseInt(match[1]);
      return total + (years > 0 && years < 20 ? years : 0);
    }, 0);

    return data;
  }
}

module.exports = ResumeParser;