const natural = require('natural');

class MatchingEngine {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.stemmer = natural.PorterStemmer;
    this.tfidf = new natural.TfIdf();
  }

  calculateMatchScore(resume, job) {
    const scores = {
      skillsMatch: this.calculateSkillsMatch(resume, job),
      experienceMatch: this.calculateExperienceMatch(resume, job),
      educationMatch: this.calculateEducationMatch(resume, job),
      locationMatch: this.calculateLocationMatch(resume, job),
      keywordMatch: this.calculateKeywordMatch(resume, job)
    };

    // Weighted scoring
    const weights = {
      skillsMatch: 0.35,
      experienceMatch: 0.25,
      educationMatch: 0.15,
      locationMatch: 0.10,
      keywordMatch: 0.15
    };

    const totalScore = Object.keys(scores).reduce((total, key) => {
      return total + (scores[key].score * weights[key]);
    }, 0);

    return {
      totalScore: Math.round(totalScore),
      matchDetails: scores
    };
  }

  calculateSkillsMatch(resume, job) {
    const resumeSkills = resume.skills || [];
    const jobSkills = job.requirements?.skills || [];
    
    if (jobSkills.length === 0) {
      return { score: 50, matchedSkills: [], missingSkills: [] };
    }

    const matchedSkills = resumeSkills.filter(skill => 
      jobSkills.some(jobSkill => 
        this.skillsMatch(skill, jobSkill)
      )
    );

    const missingSkills = jobSkills.filter(jobSkill => 
      !resumeSkills.some(skill => 
        this.skillsMatch(skill, jobSkill)
      )
    );

    const score = Math.round((matchedSkills.length / jobSkills.length) * 100);

    return {
      score: Math.min(score, 100),
      matchedSkills,
      missingSkills
    };
  }

  skillsMatch(resumeSkill, jobSkill) {
    const resume = resumeSkill.toLowerCase().trim();
    const job = jobSkill.toLowerCase().trim();
    
    // Exact match
    if (resume === job) return true;
    
    // Contains match
    if (resume.includes(job) || job.includes(resume)) return true;
    
    // Stemmed match
    const resumeStem = this.stemmer.stem(resume);
    const jobStem = this.stemmer.stem(job);
    if (resumeStem === jobStem) return true;
    
    // Similarity match using Jaro-Winkler
    const similarity = natural.JaroWinklerDistance(resume, job);
    return similarity > 0.8;
  }

  calculateExperienceMatch(resume, job) {
    const resumeExperience = resume.experienceYears || 0;
    const jobMinExp = job.requirements?.experience?.min || 0;
    const jobMaxExp = job.requirements?.experience?.max || Infinity;

    let score = 0;
    let yearsMatch = false;
    let levelMatch = false;

    if (resumeExperience >= jobMinExp && resumeExperience <= jobMaxExp) {
      score = 100;
      yearsMatch = true;
    } else if (resumeExperience < jobMinExp) {
      const deficit = jobMinExp - resumeExperience;
      score = Math.max(0, 100 - (deficit * 20)); // Lose 20 points per year deficit
    } else {
      const excess = resumeExperience - jobMaxExp;
      score = Math.max(0, 100 - (excess * 10)); // Lose 10 points per year excess
    }

    // Check experience level match
    const resumeLevel = this.determineExperienceLevel(resumeExperience);
    const jobLevel = this.determineJobLevel(job);
    levelMatch = resumeLevel === jobLevel;

    if (levelMatch) {
      score = Math.min(100, score + 10);
    }

    return {
      score: Math.round(score),
      yearsMatch,
      levelMatch
    };
  }

  determineExperienceLevel(years) {
    if (years < 1) return 'entry';
    if (years < 3) return 'junior';
    if (years < 7) return 'mid';
    if (years < 10) return 'senior';
    return 'lead';
  }

  determineJobLevel(job) {
    const title = job.title.toLowerCase();
    if (title.includes('senior') || title.includes('lead') || title.includes('principal')) return 'senior';
    if (title.includes('junior') || title.includes('entry')) return 'junior';
    if (title.includes('mid') || title.includes('intermediate')) return 'mid';
    return 'mid'; // Default
  }

  calculateEducationMatch(resume, job) {
    const resumeEducation = resume.educationLevel || 'High School';
    const jobEducation = job.requirements?.education || '';

    if (!jobEducation) {
      return { score: 50, degreeMatch: false, institutionMatch: false };
    }

    const educationLevels = {
      'High School': 1,
      'Associates': 2,
      'Bachelors': 3,
      'Masters': 4,
      'PhD': 5
    };

    const resumeLevel = educationLevels[resumeEducation] || 1;
    const jobLevel = this.parseEducationRequirement(jobEducation);

    let score = 0;
    let degreeMatch = false;

    if (resumeLevel >= jobLevel) {
      score = 100;
      degreeMatch = true;
    } else {
      score = Math.round((resumeLevel / jobLevel) * 100);
    }

    return {
      score,
      degreeMatch,
      institutionMatch: false // Could be enhanced with institution matching
    };
  }

  parseEducationRequirement(education) {
    const educationStr = education.toLowerCase();
    if (educationStr.includes('phd') || educationStr.includes('doctorate')) return 5;
    if (educationStr.includes('master')) return 4;
    if (educationStr.includes('bachelor')) return 3;
    if (educationStr.includes('associate')) return 2;
    return 1; // High school or unspecified
  }

  calculateLocationMatch(resume, job) {
    const resumeLocation = resume.parsedData?.personalInfo?.location || '';
    const jobLocation = job.requirements?.location || '';

    if (!jobLocation) {
      return { score: 50, isRemote: false, distance: 0 };
    }

    // Check for remote work
    if (jobLocation.toLowerCase().includes('remote')) {
      return { score: 100, isRemote: true, distance: 0 };
    }

    // Simple location matching (could be enhanced with geocoding)
    const resumeLoc = resumeLocation.toLowerCase();
    const jobLoc = jobLocation.toLowerCase();

    if (resumeLoc.includes(jobLoc) || jobLoc.includes(resumeLoc)) {
      return { score: 100, isRemote: false, distance: 0 };
    }

    // Check for same city/state
    const resumeParts = resumeLoc.split(',').map(p => p.trim());
    const jobParts = jobLoc.split(',').map(p => p.trim());

    const hasCommonPart = resumeParts.some(part => 
      jobParts.some(jobPart => part.includes(jobPart) || jobPart.includes(part))
    );

    return {
      score: hasCommonPart ? 70 : 30,
      isRemote: false,
      distance: hasCommonPart ? 0 : 100
    };
  }

  calculateKeywordMatch(resume, job) {
    const resumeText = this.extractResumeText(resume);
    const jobText = job.title + ' ' + job.description;
    
    const resumeKeywords = this.extractKeywords(resumeText);
    const jobKeywords = this.extractKeywords(jobText);

    if (jobKeywords.length === 0) {
      return { score: 50, matchedKeywords: [] };
    }

    const matchedKeywords = resumeKeywords.filter(keyword =>
      jobKeywords.some(jobKeyword => 
        this.keywordsMatch(keyword, jobKeyword)
      )
    );

    const score = Math.round((matchedKeywords.length / jobKeywords.length) * 100);

    return {
      score: Math.min(score, 100),
      matchedKeywords
    };
  }

  extractResumeText(resume) {
    const parts = [];
    
    if (resume.parsedData?.summary) parts.push(resume.parsedData.summary);
    if (resume.parsedData?.experience) {
      resume.parsedData.experience.forEach(exp => {
        if (exp.description) parts.push(exp.description);
        if (exp.title) parts.push(exp.title);
        if (exp.company) parts.push(exp.company);
      });
    }
    if (resume.parsedData?.projects) {
      resume.parsedData.projects.forEach(project => {
        if (project.description) parts.push(project.description);
        if (project.name) parts.push(project.name);
      });
    }

    return parts.join(' ');
  }

  extractKeywords(text) {
    const tokens = this.tokenizer.tokenize(text.toLowerCase());
    const stopWords = new Set([
      'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
      'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did',
      'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'
    ]);

    return tokens
      .filter(token => token.length > 2 && !stopWords.has(token))
      .map(token => this.stemmer.stem(token))
      .filter((token, index, arr) => arr.indexOf(token) === index) // Remove duplicates
      .slice(0, 50); // Limit to 50 keywords
  }

  keywordsMatch(keyword1, keyword2) {
    if (keyword1 === keyword2) return true;
    
    const similarity = natural.JaroWinklerDistance(keyword1, keyword2);
    return similarity > 0.85;
  }

  // Generate match explanation
  generateMatchExplanation(matchDetails) {
    const explanations = [];

    if (matchDetails.skillsMatch.score >= 80) {
      explanations.push(`Strong skills match (${matchDetails.skillsMatch.score}%)`);
    } else if (matchDetails.skillsMatch.score >= 50) {
      explanations.push(`Moderate skills match (${matchDetails.skillsMatch.score}%)`);
    } else {
      explanations.push(`Weak skills match (${matchDetails.skillsMatch.score}%)`);
    }

    if (matchDetails.experienceMatch.yearsMatch) {
      explanations.push('Experience level matches requirements');
    } else {
      explanations.push('Experience level may not match requirements');
    }

    if (matchDetails.educationMatch.degreeMatch) {
      explanations.push('Education requirements met');
    } else {
      explanations.push('Education requirements may not be met');
    }

    if (matchDetails.locationMatch.isRemote) {
      explanations.push('Remote work opportunity');
    } else if (matchDetails.locationMatch.score >= 70) {
      explanations.push('Location match found');
    }

    return explanations;
  }
}

module.exports = new MatchingEngine();