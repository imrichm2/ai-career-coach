# AI Career Coach - System Architecture

## Overview

The AI Career Coach is a full-stack web application that analyzes resumes, identifies adjacent career opportunities in Future Ready industries, calculates educational investment requirements, and generates tailored resumes for target roles.

## Technology Stack

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- shadcn/ui component library
- tRPC React Query for type-safe API calls
- Wouter for routing

**Backend:**
- Node.js with Express 4
- tRPC 11 for type-safe API
- Drizzle ORM with MySQL/TiDB
- Manus LLM integration (GPT-4 class models)
- S3-compatible storage for resume files

**Authentication:**
- Manus OAuth integration
- JWT-based session management

## Data Models

### Database Schema

#### Users Table (Pre-existing)
- `id`: Primary key
- `openId`: OAuth identifier
- `name`, `email`: User profile
- `role`: User role (admin/user)
- `createdAt`, `updatedAt`, `lastSignedIn`: Timestamps

#### Resumes Table
- `id`: Primary key
- `userId`: Foreign key to users
- `originalFileName`: Uploaded file name
- `fileKey`: S3 storage key
- `fileUrl`: Public URL to resume file
- `parsedContent`: JSON blob with extracted resume data
- `createdAt`: Upload timestamp

#### Career Analyses Table
- `id`: Primary key
- `resumeId`: Foreign key to resumes
- `userId`: Foreign key to users
- `currentRole`: Extracted current position
- `currentIndustry`: Current industry sector
- `targetRole`: Recommended next role
- `targetIndustry`: Future Ready industry
- `growthRate`: Job growth percentage
- `medianSalary`: Target role salary
- `skillsGap`: JSON array of skills to acquire
- `educationRequired`: Required education level
- `educationCost`: Estimated cost range
- `educationDuration`: Time investment
- `transitionPath`: JSON object with detailed pathway
- `createdAt`: Analysis timestamp

#### Rewritten Resumes Table
- `id`: Primary key
- `analysisId`: Foreign key to career_analyses
- `userId`: Foreign key to users
- `content`: Rewritten resume text (Markdown)
- `targetRole`: Role the resume is tailored for
- `createdAt`: Generation timestamp

## System Flow

### 1. Resume Upload & Parsing
```
User uploads resume (PDF/DOCX) 
  → Frontend validates file (size, type)
  → Upload to S3 via backend tRPC procedure
  → Store file metadata in resumes table
  → Extract text using LLM with structured output
  → Parse resume sections: contact, summary, experience, education, skills
  → Store parsed data in parsedContent JSON field
```

### 2. Career Analysis
```
Parsed resume data
  → LLM analyzes current role, skills, and experience
  → Match against Future Ready industries database (WEF + BLS data)
  → Calculate skill gaps using predefined transition pathways
  → Determine adjacent roles with highest growth potential
  → Rank recommendations by: growth rate, salary, skill overlap
  → Select top recommendation
  → Calculate educational investment (cost + time)
  → Store analysis in career_analyses table
```

### 3. Resume Rewriting
```
Career analysis + parsed resume
  → LLM generates rewritten resume with:
    - Reframed experience highlighting transferable skills
    - Skills section aligned with target role requirements
    - Summary statement tailored to target industry
    - Achievement bullets repositioned for relevance
  → Format as professional Markdown
  → Store in rewritten_resumes table
  → Return to frontend for display and download
```

## LLM Integration Strategy

### Resume Parsing Prompt
```
System: You are an expert resume parser. Extract structured information from resumes.
User: [Resume text]
Response Format: JSON Schema with fields:
  - contactInfo: { name, email, phone, location, linkedin }
  - summary: string
  - experience: [{ company, title, duration, achievements[] }]
  - education: [{ institution, degree, field, year }]
  - skills: { technical[], soft[], certifications[] }
```

### Career Analysis Prompt
```
System: You are a career transition expert specializing in Future Ready industries.
Context: [Future Ready industries data, growth rates, skill requirements]
User: Analyze this resume and recommend the best adjacent career move.
Resume Data: [Parsed resume JSON]
Response Format: JSON Schema with:
  - currentRole, currentIndustry
  - recommendedRole, targetIndustry, growthRate, medianSalary
  - skillsGap: [{ skill, importance, acquisitionMethod }]
  - educationPath: { level, cost, duration, programs[] }
  - transitionRationale: string
```

### Resume Rewriting Prompt
```
System: You are a professional resume writer specializing in career transitions.
User: Rewrite this resume to target [target role] in [target industry].
Input:
  - Original resume: [Parsed data]
  - Target role requirements: [Skills, qualifications]
  - Career analysis: [Skills gap, transition rationale]
Output: Professional resume in Markdown format emphasizing transferable skills and relevant achievements.
```

## Future Ready Industries Data

The system uses a curated dataset based on WEF Future of Jobs Report 2025 and BLS Occupational Outlook Handbook:

**Top Growth Industries:**
1. AI & Technology (Data Science, Cybersecurity, Software Development)
2. Renewable Energy (Solar, Wind, Green Infrastructure)
3. Healthcare (Nurse Practitioners, Physician Assistants, Health Services Management)
4. Financial Analytics (Actuaries, Operations Research, Financial Examiners)
5. Advanced Manufacturing (Automation, Robotics)

**Career Transition Pathways:**
- Predefined mappings of common transitions (e.g., Software Developer → Data Scientist)
- Skill gap templates for each pathway
- Educational requirement matrices
- Cost estimation formulas

## API Endpoints (tRPC Procedures)

### Public Procedures
- `auth.me`: Get current user
- `auth.logout`: Clear session

### Protected Procedures
- `resume.upload`: Upload and parse resume file
- `resume.list`: Get user's uploaded resumes
- `resume.get`: Get specific resume details
- `analysis.create`: Analyze resume and generate recommendations
- `analysis.list`: Get user's career analyses
- `analysis.get`: Get specific analysis details
- `resume.rewrite`: Generate rewritten resume for target role
- `resume.download`: Get downloadable resume file

## Security Considerations

- All file uploads validated for type and size
- S3 keys use random suffixes to prevent enumeration
- User data isolated by userId in all queries
- Resume content never exposed in API responses without authentication
- Rate limiting on LLM-heavy operations to prevent abuse

## Performance Optimizations

- Resume parsing: ~5-10 seconds (LLM processing)
- Career analysis: ~10-15 seconds (LLM + data matching)
- Resume rewriting: ~8-12 seconds (LLM generation)
- Total flow: ~25-40 seconds end-to-end
- Implement loading states with progress indicators
- Cache Future Ready industries data in memory
- Use optimistic updates for UI responsiveness

## Deployment Considerations

- Environment variables injected by Manus platform
- Database migrations via `pnpm db:push`
- S3 storage automatically configured
- LLM API credentials pre-configured
- Auto-scaling infrastructure with global CDN
