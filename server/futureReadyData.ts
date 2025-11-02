/**
 * Future Ready Industries and Career Transition Data
 * Based on WEF Future of Jobs Report 2025 and BLS Occupational Outlook Handbook
 */

export interface CareerPath {
  role: string;
  industry: string;
  growthRate: string;
  medianSalary: string;
  educationRequired: string;
  educationCost: string;
  educationDuration: string;
  keySkills: string[];
  fromRoles: string[];
}

export const futureReadyPaths: CareerPath[] = [
  // AI & Technology
  {
    role: "Data Scientist",
    industry: "AI & Technology",
    growthRate: "34%",
    medianSalary: "$112,590",
    educationRequired: "Bachelor's or Master's in Data Science, Statistics, or Computer Science",
    educationCost: "$12,000 - $18,000 (Bootcamp) or $30,000 - $80,000 (Master's)",
    educationDuration: "3-6 months (Bootcamp) or 1-2 years (Master's)",
    keySkills: ["Python", "R", "Machine Learning", "Statistics", "SQL", "Data Visualization", "Big Data"],
    fromRoles: ["Software Developer", "Business Analyst", "Financial Analyst", "Research Analyst", "Database Administrator"]
  },
  {
    role: "Information Security Analyst",
    industry: "AI & Technology",
    growthRate: "29%",
    medianSalary: "$124,910",
    educationRequired: "Bachelor's in Cybersecurity, Computer Science, or IT + Certifications (CISSP, CompTIA Security+)",
    educationCost: "$500 - $3,000 (Certifications) or $40,000 - $100,000 (Bachelor's)",
    educationDuration: "1-6 months (Certifications) or 4 years (Bachelor's)",
    keySkills: ["Network Security", "Penetration Testing", "Risk Assessment", "Cryptography", "Security Protocols", "Incident Response"],
    fromRoles: ["IT Support", "Network Administrator", "Systems Administrator", "Software Developer", "Database Administrator"]
  },
  {
    role: "AI/ML Specialist",
    industry: "AI & Technology",
    growthRate: "40%+",
    medianSalary: "$120,000 - $150,000",
    educationRequired: "Master's in AI/ML, Computer Science, or specialized bootcamp",
    educationCost: "$10,000 - $20,000 (Bootcamp) or $30,000 - $80,000 (Master's)",
    educationDuration: "6-12 months (Bootcamp) or 1-2 years (Master's)",
    keySkills: ["Deep Learning", "Neural Networks", "TensorFlow", "PyTorch", "NLP", "Computer Vision", "Python"],
    fromRoles: ["Software Developer", "Data Scientist", "Research Engineer", "Data Analyst", "Software Engineer"]
  },
  {
    role: "Software Developer",
    industry: "AI & Technology",
    growthRate: "25%",
    medianSalary: "$110,000 - $130,000",
    educationRequired: "Bachelor's in Computer Science or Coding Bootcamp",
    educationCost: "$10,000 - $20,000 (Bootcamp) or $40,000 - $100,000 (Bachelor's)",
    educationDuration: "3-6 months (Bootcamp) or 4 years (Bachelor's)",
    keySkills: ["JavaScript", "Python", "Java", "React", "Node.js", "Git", "APIs", "Databases"],
    fromRoles: ["Web Designer", "IT Support", "Business Analyst", "QA Tester", "Technical Writer"]
  },
  
  // Renewable Energy
  {
    role: "Wind Turbine Service Technician",
    industry: "Renewable Energy",
    growthRate: "50%",
    medianSalary: "$62,580",
    educationRequired: "Technical training or Associate degree in Wind Energy Technology",
    educationCost: "$5,000 - $15,000",
    educationDuration: "6-12 months",
    keySkills: ["Electrical Systems", "Mechanical Maintenance", "Safety Protocols", "Troubleshooting", "Hydraulics"],
    fromRoles: ["Electrician", "HVAC Technician", "Mechanical Technician", "Industrial Maintenance", "Construction Worker"]
  },
  {
    role: "Solar Photovoltaic Installer",
    industry: "Renewable Energy",
    growthRate: "42%",
    medianSalary: "$51,860",
    educationRequired: "Certification program in Solar PV Installation",
    educationCost: "$1,000 - $3,000",
    educationDuration: "2-6 months",
    keySkills: ["Electrical Wiring", "Solar Panel Installation", "Safety Standards", "Blueprint Reading", "System Testing"],
    fromRoles: ["Electrician", "Roofer", "Construction Worker", "HVAC Technician", "General Contractor"]
  },
  
  // Healthcare
  {
    role: "Nurse Practitioner",
    industry: "Healthcare",
    growthRate: "40%",
    medianSalary: "$129,210",
    educationRequired: "Master of Science in Nursing (MSN) + RN license",
    educationCost: "$40,000 - $70,000",
    educationDuration: "2-3 years",
    keySkills: ["Advanced Clinical Skills", "Patient Assessment", "Prescribing Authority", "Diagnosis", "Care Coordination"],
    fromRoles: ["Registered Nurse", "Licensed Practical Nurse", "Clinical Nurse", "Emergency Room Nurse", "ICU Nurse"]
  },
  {
    role: "Physician Assistant",
    industry: "Healthcare",
    growthRate: "20%",
    medianSalary: "$133,260",
    educationRequired: "Master's degree in Physician Assistant Studies",
    educationCost: "$50,000 - $90,000",
    educationDuration: "2-3 years",
    keySkills: ["Clinical Medicine", "Patient Examination", "Diagnosis", "Treatment Planning", "Medical Procedures"],
    fromRoles: ["Registered Nurse", "Paramedic", "Medical Assistant", "Emergency Medical Technician", "Clinical Coordinator"]
  },
  {
    role: "Medical and Health Services Manager",
    industry: "Healthcare",
    growthRate: "23%",
    medianSalary: "$117,960",
    educationRequired: "Bachelor's or Master's in Healthcare Administration (MHA) or MBA",
    educationCost: "$30,000 - $60,000 (Master's)",
    educationDuration: "2 years",
    keySkills: ["Healthcare Policy", "Operations Management", "Financial Management", "Regulatory Compliance", "Leadership"],
    fromRoles: ["Healthcare Administrator", "Clinical Manager", "Office Manager", "Business Analyst", "Operations Manager"]
  },
  
  // Financial Analytics
  {
    role: "Actuary",
    industry: "Financial Analytics",
    growthRate: "22%",
    medianSalary: "$125,770",
    educationRequired: "Bachelor's in Actuarial Science, Math, or Statistics + Actuarial Exams",
    educationCost: "$2,000 - $5,000 (Exams) + study materials",
    educationDuration: "2-4 years (for exams)",
    keySkills: ["Statistical Analysis", "Risk Assessment", "Financial Modeling", "Probability Theory", "Excel", "Programming"],
    fromRoles: ["Financial Analyst", "Data Analyst", "Risk Analyst", "Accountant", "Insurance Underwriter"]
  },
  {
    role: "Operations Research Analyst",
    industry: "Financial Analytics",
    growthRate: "21%",
    medianSalary: "$91,290",
    educationRequired: "Bachelor's or Master's in Operations Research, Analytics, or related field",
    educationCost: "$30,000 - $80,000 (Master's)",
    educationDuration: "1-2 years",
    keySkills: ["Optimization", "Statistical Modeling", "Data Analysis", "Simulation", "Linear Programming", "Python/R"],
    fromRoles: ["Business Analyst", "Data Analyst", "Financial Analyst", "Supply Chain Analyst", "Management Consultant"]
  },
  {
    role: "Financial Examiner",
    industry: "Financial Analytics",
    growthRate: "19%",
    medianSalary: "$90,400",
    educationRequired: "Bachelor's in Finance, Accounting, or Economics + Regulatory training",
    educationCost: "$2,000 - $5,000 (Additional certifications)",
    educationDuration: "3-6 months",
    keySkills: ["Financial Analysis", "Regulatory Compliance", "Risk Assessment", "Auditing", "Banking Regulations"],
    fromRoles: ["Accountant", "Auditor", "Financial Analyst", "Compliance Officer", "Bank Examiner"]
  },
  
  // Additional High-Growth Roles
  {
    role: "Physical Therapist Assistant",
    industry: "Healthcare",
    growthRate: "22%",
    medianSalary: "$65,510",
    educationRequired: "Associate degree in Physical Therapy",
    educationCost: "$10,000 - $30,000",
    educationDuration: "2 years",
    keySkills: ["Patient Care", "Therapeutic Exercises", "Mobility Training", "Documentation", "Rehabilitation Techniques"],
    fromRoles: ["Medical Assistant", "Nursing Assistant", "Personal Trainer", "Athletic Trainer", "Occupational Therapy Aide"]
  },
  {
    role: "Substance Abuse Counselor",
    industry: "Healthcare",
    growthRate: "17%",
    medianSalary: "$59,190",
    educationRequired: "Bachelor's or Master's in Counseling, Psychology, or Social Work",
    educationCost: "$30,000 - $80,000",
    educationDuration: "1-2 years (Master's)",
    keySkills: ["Counseling Techniques", "Crisis Intervention", "Treatment Planning", "Group Therapy", "Empathy"],
    fromRoles: ["Social Worker", "Psychologist", "Case Manager", "Mental Health Technician", "Community Outreach Worker"]
  }
];

/**
 * Find best matching career path based on current role and skills
 */
export function findBestCareerMatch(currentRole: string, skills: string[]): CareerPath | null {
  const normalizedRole = currentRole.toLowerCase();
  const normalizedSkills = skills.map(s => s.toLowerCase());
  
  let bestMatch: CareerPath | null = null;
  let highestScore = 0;
  
  for (const path of futureReadyPaths) {
    let score = 0;
    
    // Check if current role matches any "from" roles
    const matchesFromRole = path.fromRoles.some(fromRole => 
      normalizedRole.includes(fromRole.toLowerCase()) || 
      fromRole.toLowerCase().includes(normalizedRole)
    );
    
    if (matchesFromRole) {
      score += 50; // High weight for direct role match
    }
    
    // Check skill overlap
    const skillOverlap = path.keySkills.filter(pathSkill =>
      normalizedSkills.some(userSkill => 
        userSkill.includes(pathSkill.toLowerCase()) || 
        pathSkill.toLowerCase().includes(userSkill)
      )
    ).length;
    
    score += skillOverlap * 10; // Weight for each matching skill
    
    // Prefer higher growth rates
    const growthValue = parseInt(path.growthRate);
    if (!isNaN(growthValue)) {
      score += growthValue / 2;
    }
    
    if (score > highestScore) {
      highestScore = score;
      bestMatch = path;
    }
  }
  
  return bestMatch;
}

/**
 * Get all career paths sorted by growth rate
 */
export function getAllPathsSortedByGrowth(): CareerPath[] {
  return [...futureReadyPaths].sort((a, b) => {
    const growthA = parseInt(a.growthRate) || 0;
    const growthB = parseInt(b.growthRate) || 0;
    return growthB - growthA;
  });
}
