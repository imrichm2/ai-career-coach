# AI Career Coach - User Guide

## Purpose

The AI Career Coach helps professionals discover adjacent career moves to Future Ready industries, calculate educational investments, and generate tailored resumes for target roles.

## Access

Public access - no login required to use the career assessment tool.

---

## Powered by Manus

**Technology Stack:**
- **Frontend**: React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui components
- **Backend**: Express 4 + tRPC 11 with type-safe API contracts
- **Database**: MySQL/TiDB with Drizzle ORM for structured data storage
- **AI Integration**: Advanced LLM-powered resume parsing, career analysis, and content generation
- **File Storage**: S3-compatible cloud storage for secure resume uploads
- **Deployment**: Auto-scaling infrastructure with global CDN for optimal performance

This cutting-edge stack delivers intelligent career guidance with enterprise-grade reliability and sub-second response times.

---

## Using Your Website

The AI Career Coach guides you through three main steps to discover your next career move.

**Step 1: Upload Your Resume**

Visit the homepage and "Click to upload or drag and drop" your resume file. The system accepts PDF, DOC, DOCX, and TXT files up to 5MB. Once uploaded, click "Analyze Resume" to begin processing. The AI extracts your experience, skills, and education in 5-10 seconds.

**Step 2: Review Career Analysis**

After upload, click "Analyze Career Path" to see your personalized assessment. The results show your recommended target role in a Future Ready industry, projected growth rate, median salary, and skills you need to develop. You'll also see educational investment details including cost estimates and duration. This analysis takes 10-15 seconds to complete.

**Step 3: Save and Compare Scenarios**

After viewing your analysis, click "Save Scenario" to store this career path (login required). Give it a memorable name like "AI Engineer Path" or "Data Scientist Route." Upload your resume again to explore different career options, then visit the Compare page to see up to three scenarios side-by-side. The comparison table shows growth rates, salaries, education costs, and skills gaps to help you choose the best path.

**Step 4: Generate Tailored Resume**

Click "Generate Tailored Resume" to create a rewritten version optimized for your target role. The AI restructures your experience to emphasize transferable skills and align with industry requirements. Click "Download Resume" to save the Markdown file, which you can convert to PDF or Word format using online tools.

---

## Managing Your Website

**Settings Panel**

Access the Management UI from the header icon to configure your website. In Settings → General, update the website name and logo. In Settings → Domains, modify the auto-generated domain or bind custom domains for professional branding.

**Database Panel**

View uploaded resumes, career analyses, and generated resumes through the Database interface. The full connection info appears in bottom-left settings if you need direct database access. Remember to enable SSL for secure connections.

**Dashboard Panel**

Monitor website usage through the Dashboard after publishing. Track unique visitors and page views to understand user engagement with your career coaching tool.

---

## Next Steps

Talk to Manus AI anytime to request changes or add features. You can enhance the assessment with additional career paths, integrate email notifications for completed analyses, or add user accounts to save multiple resume versions.
