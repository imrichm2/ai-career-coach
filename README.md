# AI Career Coach

An AI-driven career coaching platform that helps professionals discover adjacent career moves to Future Ready industries, calculate educational investments, and generate tailored resumes.

## Features

### 🎯 Resume Analysis
- Upload resumes in PDF, DOC, DOCX, or TXT format
- AI-powered parsing extracts skills, experience, and education
- Secure cloud storage for resume files

### 🚀 Career Transition Recommendations
- Identifies optimal adjacent career moves to Future Ready industries
- Based on WEF 2025 Future of Jobs Report data (170M+ new jobs)
- Analyzes 15+ high-growth roles including:
  - AI/ML Engineers & Specialists
  - Data Scientists & Analysts
  - Renewable Energy Engineers
  - Cybersecurity Specialists
  - And more...

### 📊 Comprehensive Career Insights
- **Growth Rate**: Projected job growth through 2030
- **Median Salary**: Annual compensation for target roles
- **Skills Gap Analysis**: Identifies skills you need to develop with priority levels
- **Educational Investment**: Cost estimates ($1K-$90K) and duration for required training

### 🔄 Scenario Comparison
- Save multiple career analyses (requires login)
- Compare up to 3 scenarios side-by-side
- Detailed comparison table with key metrics
- Rename and manage saved scenarios

### 📝 Resume Rewriting
- AI-generated resumes optimized for target roles
- Emphasizes transferable skills and relevant experience
- Download in Markdown format (convertible to PDF/Word)

## Technology Stack

### Frontend
- React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui components
- tRPC 11 for type-safe API calls
- Wouter for routing

### Backend
- Express 4 + Node.js
- tRPC 11 with end-to-end type safety
- MySQL/TiDB with Drizzle ORM
- S3-compatible cloud storage

### AI Integration
- Advanced LLM-powered analysis
- Structured resume parsing
- Career transition algorithms
- Content generation for resume rewriting

## Design

The application features a warm, professional design inspired by adjacent.world:
- Orange (#E89B3C) and dark green (#4A6B5C) color scheme
- Cream/beige backgrounds (#F5E6D3)
- Responsive layout with mobile-first approach
- Accessible UI components

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm package manager
- MySQL/TiDB database
- S3-compatible storage

### Installation

```bash
# Install dependencies
pnpm install

# Push database schema
pnpm db:push

# Start development server
pnpm dev
```

### Environment Variables

Configure these environment variables in your deployment:
- `DATABASE_URL`: MySQL connection string
- `JWT_SECRET`: Session signing secret
- `BUILT_IN_FORGE_API_KEY`: LLM API key
- `BUILT_IN_FORGE_API_URL`: LLM API endpoint
- Storage credentials for S3

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable UI components
│   │   └── lib/           # tRPC client setup
├── server/                 # Backend Express + tRPC
│   ├── routers.ts         # Main tRPC router
│   ├── careerRouter.ts    # Career coach endpoints
│   ├── db.ts              # Database queries
│   ├── careerAnalyzer.ts  # AI analysis logic
│   ├── resumeParser.ts    # Resume parsing
│   └── resumeRewriter.ts  # Resume generation
├── drizzle/               # Database schema & migrations
└── storage/               # S3 storage helpers
```

## API Endpoints

### Career Coach Routes
- `career.uploadResume` - Upload and parse resume
- `career.getResume` - Fetch resume by ID
- `career.analyzeCareer` - Generate career transition analysis
- `career.getAnalysis` - Fetch analysis by ID
- `career.rewriteResume` - Generate tailored resume
- `career.getRewrittenResume` - Fetch rewritten resume
- `career.saveScenario` - Save analysis for comparison
- `career.listScenarios` - List user's saved scenarios
- `career.getScenario` - Fetch specific scenario
- `career.updateScenario` - Update scenario name/notes
- `career.deleteScenario` - Delete saved scenario

## Future Ready Industries

The platform analyzes transitions to these high-growth sectors:
- Artificial Intelligence & Machine Learning
- Data Science & Analytics
- Renewable Energy & Sustainability
- Cybersecurity
- Healthcare Technology
- Fintech & Digital Finance
- And more...

## Contributing

This is a demonstration project built with Manus AI. For questions or contributions, please open an issue.

## License

MIT License - See LICENSE file for details

## Acknowledgments

- Career data based on WEF Future of Jobs Report 2025
- BLS Occupational Outlook Handbook
- Built with Manus AI platform
- Design inspired by adjacent.world
