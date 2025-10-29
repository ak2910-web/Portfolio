const natural = require('natural');
const tokenizer = new natural.WordTokenizer();
const TfIdf = natural.TfIdf;

class AIAnalyzer {
  constructor() {
    this.tfidf = new TfIdf();
  }

  preprocessText(text) {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  calculateSkillMatch(resumeSkills, jobSkills) {
    const matchedSkills = resumeSkills.filter(skill => 
      jobSkills.some(jobSkill => jobSkill.toLowerCase().includes(skill.toLowerCase()))
    );
    return {
      matchedSkills,
      matchPercentage: (matchedSkills.length / jobSkills.length) * 100
    };
  }

  calculateExperienceMatch(resumeYears, jobRequirements) {
    const meetsMinimum = resumeYears >= jobRequirements.min;
    const withinRange = resumeYears <= (jobRequirements.max || resumeYears + 2);
    return {
      meets: meetsMinimum && withinRange,
      difference: resumeYears - jobRequirements.min
    };
  }

  analyzeEducationMatch(resumeEducation, jobEducation) {
    const educationLevels = {
      'high school': 1,
      'associate': 2,
      'bachelor': 3,
      'master': 4,
      'phd': 5
    };

    const getHighestLevel = (education) => {
      let highest = 0;
      Object.entries(educationLevels).forEach(([level, value]) => {
        if (education.toLowerCase().includes(level) && value > highest) {
          highest = value;
        }
      });
      return highest;
    };

    const resumeLevel = getHighestLevel(resumeEducation);
    const requiredLevel = getHighestLevel(jobEducation);

    return {
      meets: resumeLevel >= requiredLevel,
      level: Object.keys(educationLevels).find(key => 
        educationLevels[key] === resumeLevel
      )
    };
  }

  async analyzeResume(resumeData, jobData) {
    // Calculate various match scores
    const skillMatch = this.calculateSkillMatch(resumeData.skills, jobData.requirements.skills);
    const experienceMatch = this.calculateExperienceMatch(
      resumeData.yearsOfExperience, 
      jobData.requirements.experience
    );
    const educationMatch = this.analyzeEducationMatch(
      resumeData.education,
      jobData.requirements.education[0]
    );

    // Calculate semantic similarity between resume and job description
    this.tfidf = new TfIdf();
    this.tfidf.addDocument(this.preprocessText(resumeData.rawText));
    this.tfidf.addDocument(this.preprocessText(jobData.description));
    
    const similarityScore = this.calculateSimilarity();

    const overallScore = (
      skillMatch.matchPercentage * 0.4 +
      (experienceMatch.meets ? 30 : 15) +
      (educationMatch.meets ? 20 : 10) +
      similarityScore * 0.1
    );

    return {
      overallMatch: Math.round(overallScore),
      details: {
        skills: skillMatch,
        experience: experienceMatch,
        education: educationMatch,
        semanticMatch: Math.round(similarityScore)
      },
      analysis: {
        strengths: this.analyzeStrengths(skillMatch, experienceMatch, educationMatch),
        gaps: this.analyzeGaps(skillMatch, experienceMatch, educationMatch),
        recommendations: this.generateRecommendations(skillMatch, experienceMatch, educationMatch)
      }
    };
  }

  calculateSimilarity() {
    let similarity = 0;
    this.tfidf.listTerms(0 /* first document */).forEach(item => {
      const term = item.term;
      const doc1Score = this.tfidf.tfidf(term, 0);
      const doc2Score = this.tfidf.tfidf(term, 1);
      similarity += Math.min(doc1Score, doc2Score);
    });
    return similarity * 100;
  }

  analyzeStrengths(skillMatch, experienceMatch, educationMatch) {
    const strengths = [];
    if (skillMatch.matchPercentage > 70) {
      strengths.push('Strong skill match with the required qualifications');
    }
    if (experienceMatch.meets && experienceMatch.difference > 2) {
      strengths.push('Exceeds required years of experience');
    }
    if (educationMatch.meets) {
      strengths.push('Meets or exceeds educational requirements');
    }
    return strengths;
  }

  analyzeGaps(skillMatch, experienceMatch, educationMatch) {
    const gaps = [];
    if (skillMatch.matchPercentage < 50) {
      gaps.push('Missing several key required skills');
    }
    if (!experienceMatch.meets) {
      gaps.push('Does not meet minimum experience requirements');
    }
    if (!educationMatch.meets) {
      gaps.push('Does not meet minimum education requirements');
    }
    return gaps;
  }

  generateRecommendations(skillMatch, experienceMatch, educationMatch) {
    const recommendations = [];
    
    if (skillMatch.matchPercentage < 70) {
      recommendations.push('Consider acquiring additional skills in: ' + 
        skillMatch.missingSkills.join(', '));
    }
    
    if (!experienceMatch.meets) {
      recommendations.push('Gain more experience in relevant roles');
    }
    
    if (!educationMatch.meets) {
      recommendations.push('Consider pursuing higher education or relevant certifications');
    }
    
    return recommendations;
  }
}

module.exports = new AIAnalyzer();