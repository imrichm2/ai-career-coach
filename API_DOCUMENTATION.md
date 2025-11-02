# AI Career Coach - API Documentation

## Overview

The AI Career Coach backend provides type-safe tRPC endpoints for resume analysis, career transition recommendations, and resume rewriting. All endpoints are accessible via the `trpc.career.*` namespace on the frontend.

## Authentication

All endpoints require authentication via Manus OAuth. Use the `useAuth()` hook to check authentication status.

```tsx
import { useAuth } from "@/_core/hooks/useAuth";

const { user, isAuthenticated } = useAuth();
```

## API Endpoints

### 1. Upload Resume

**Endpoint:** `trpc.career.uploadResume.useMutation()`

**Description:** Uploads a resume file (PDF or TXT), extracts text, parses it using AI, and stores it in the database.

**Input:**
```typescript
{
  fileName: string;        // Original filename (e.g., "john_doe_resume.pdf")
  fileData: string;        // Base64-encoded file content
  mimeType: string;        // "application/pdf" or "text/plain"
}
```

**Output:**
```typescript
{
  success: boolean;
  resumeId: number;
  parsed: {
    contactInfo: {
      name: string;
      email: string;
      phone: string;
      location: string;
      linkedin: string;
    };
    summary: string;
    experience: Array<{
      company: string;
      title: string;
      duration: string;
      achievements: string[];
    }>;
    education: Array<{
      institution: string;
      degree: string;
      field: string;
      year: string;
    }>;
    skills: {
      technical: string[];
      soft: string[];
      certifications: string[];
    };
  };
}
```

**Usage Example:**
```tsx
const uploadMutation = trpc.career.uploadResume.useMutation();

const handleFileUpload = async (file: File) => {
  const reader = new FileReader();
  reader.onload = async (e) => {
    const base64Data = e.target?.result?.toString().split(',')[1];
    
    const result = await uploadMutation.mutateAsync({
      fileName: file.name,
      fileData: base64Data!,
      mimeType: file.type
    });
    
    console.log("Resume uploaded:", result.resumeId);
  };
  reader.readAsDataURL(file);
};
```

**Constraints:**
- Maximum file size: 5MB
- Supported formats: PDF, TXT
- Processing time: 5-10 seconds

---

### 2. List User Resumes

**Endpoint:** `trpc.career.listResumes.useQuery()`

**Description:** Retrieves all resumes uploaded by the authenticated user.

**Input:** None

**Output:**
```typescript
Array<{
  id: number;
  userId: number;
  originalFileName: string;
  fileKey: string;
  fileUrl: string;
  parsedContent: ParsedResume | null;
  createdAt: Date;
}>
```

**Usage Example:**
```tsx
const { data: resumes, isLoading } = trpc.career.listResumes.useQuery();

return (
  <div>
    {resumes?.map(resume => (
      <div key={resume.id}>
        <h3>{resume.originalFileName}</h3>
        <p>Uploaded: {resume.createdAt.toLocaleDateString()}</p>
      </div>
    ))}
  </div>
);
```

---

### 3. Get Specific Resume

**Endpoint:** `trpc.career.getResume.useQuery({ resumeId })`

**Description:** Retrieves details of a specific resume.

**Input:**
```typescript
{
  resumeId: number;
}
```

**Output:**
```typescript
{
  id: number;
  userId: number;
  originalFileName: string;
  fileKey: string;
  fileUrl: string;
  parsedContent: ParsedResume | null;
  createdAt: Date;
}
```

---

### 4. Analyze Career Transition

**Endpoint:** `trpc.career.analyzeCareer.useMutation()`

**Description:** Analyzes a parsed resume and generates career transition recommendations to Future Ready industries.

**Input:**
```typescript
{
  resumeId: number;
}
```

**Output:**
```typescript
{
  success: boolean;
  analysisId: number;
  analysis: {
    currentRole: string;
    currentIndustry: string;
    targetRole: string;
    targetIndustry: string;
    growthRate: string;              // e.g., "34%"
    medianSalary: string;            // e.g., "$112,590"
    skillsGap: Array<{
      skill: string;
      importance: string;            // "High", "Medium", "Low"
      acquisitionMethod: string;     // How to learn the skill
    }>;
    educationRequired: string;
    educationCost: string;           // e.g., "$12,000 - $18,000"
    educationDuration: string;       // e.g., "3-6 months"
    transitionRationale: string;     // Detailed explanation
    careerPath: CareerPath;          // Full career path data
  };
}
```

**Usage Example:**
```tsx
const analyzeMutation = trpc.career.analyzeCareer.useMutation();

const handleAnalyze = async (resumeId: number) => {
  const result = await analyzeMutation.mutateAsync({ resumeId });
  console.log("Target role:", result.analysis.targetRole);
  console.log("Skills gap:", result.analysis.skillsGap);
};
```

**Processing Time:** 10-15 seconds

---

### 5. List Career Analyses

**Endpoint:** `trpc.career.listAnalyses.useQuery()`

**Description:** Retrieves all career analyses for the authenticated user.

**Input:** None

**Output:**
```typescript
Array<{
  id: number;
  resumeId: number;
  userId: number;
  currentRole: string | null;
  currentIndustry: string | null;
  targetRole: string;
  targetIndustry: string;
  growthRate: string | null;
  medianSalary: string | null;
  skillsGap: Array<SkillGap>;
  educationRequired: string | null;
  educationCost: string | null;
  educationDuration: string | null;
  transitionPath: {
    rationale: string;
    careerPath: CareerPath;
  } | null;
  createdAt: Date;
}>
```

---

### 6. Get Specific Analysis

**Endpoint:** `trpc.career.getAnalysis.useQuery({ analysisId })`

**Description:** Retrieves details of a specific career analysis.

**Input:**
```typescript
{
  analysisId: number;
}
```

**Output:** Same as single item from `listAnalyses`

---

### 7. Rewrite Resume

**Endpoint:** `trpc.career.rewriteResume.useMutation()`

**Description:** Generates a rewritten resume tailored for the target role identified in the career analysis.

**Input:**
```typescript
{
  analysisId: number;
}
```

**Output:**
```typescript
{
  success: boolean;
  rewrittenResumeId: number;
  content: string;  // Markdown-formatted resume
}
```

**Usage Example:**
```tsx
const rewriteMutation = trpc.career.rewriteResume.useMutation();

const handleRewrite = async (analysisId: number) => {
  const result = await rewriteMutation.mutateAsync({ analysisId });
  
  // Display or download the rewritten resume
  console.log(result.content);
};
```

**Processing Time:** 8-12 seconds

---

### 8. Get Rewritten Resume

**Endpoint:** `trpc.career.getRewrittenResume.useQuery({ analysisId })`

**Description:** Retrieves a previously generated rewritten resume.

**Input:**
```typescript
{
  analysisId: number;
}
```

**Output:**
```typescript
{
  id: number;
  analysisId: number;
  userId: number;
  content: string;      // Markdown-formatted resume
  targetRole: string;
  createdAt: Date;
} | null
```

---

## Complete User Flow

### Typical Usage Pattern

```tsx
import { trpc } from "@/lib/trpc";

function CareerCoachFlow() {
  const uploadMutation = trpc.career.uploadResume.useMutation();
  const analyzeMutation = trpc.career.analyzeCareer.useMutation();
  const rewriteMutation = trpc.career.rewriteResume.useMutation();

  const [resumeId, setResumeId] = useState<number | null>(null);
  const [analysisId, setAnalysisId] = useState<number | null>(null);

  // Step 1: Upload Resume
  const handleUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result?.toString().split(',')[1];
      
      const result = await uploadMutation.mutateAsync({
        fileName: file.name,
        fileData: base64Data!,
        mimeType: file.type
      });
      
      setResumeId(result.resumeId);
    };
    reader.readAsDataURL(file);
  };

  // Step 2: Analyze Career
  const handleAnalyze = async () => {
    if (!resumeId) return;
    
    const result = await analyzeMutation.mutateAsync({ resumeId });
    setAnalysisId(result.analysisId);
  };

  // Step 3: Rewrite Resume
  const handleRewrite = async () => {
    if (!analysisId) return;
    
    const result = await rewriteMutation.mutateAsync({ analysisId });
    // Display or download result.content
  };

  return (
    <div>
      {/* Upload UI */}
      {/* Analysis Results UI */}
      {/* Rewritten Resume UI */}
    </div>
  );
}
```

---

## Error Handling

All mutations can throw errors. Handle them appropriately:

```tsx
const uploadMutation = trpc.career.uploadResume.useMutation({
  onError: (error) => {
    console.error("Upload failed:", error.message);
    toast.error(error.message);
  },
  onSuccess: (data) => {
    toast.success("Resume uploaded successfully!");
  }
});
```

---

## Loading States

Display loading indicators during AI processing:

```tsx
const analyzeMutation = trpc.career.analyzeCareer.useMutation();

return (
  <Button 
    onClick={() => handleAnalyze()} 
    disabled={analyzeMutation.isLoading}
  >
    {analyzeMutation.isLoading ? (
      <>
        <Loader2 className="animate-spin mr-2" />
        Analyzing (10-15s)...
      </>
    ) : (
      "Analyze Career"
    )}
  </Button>
);
```

---

## Future Ready Industries Data

The system uses curated data from:
- **WEF Future of Jobs Report 2025** (170M new jobs by 2030)
- **BLS Occupational Outlook Handbook** (fastest growing occupations)

**Top Growth Industries:**
1. AI & Technology (Data Scientists, Cybersecurity, Software Development)
2. Renewable Energy (Wind Turbine Technicians, Solar Installers)
3. Healthcare (Nurse Practitioners, Physician Assistants)
4. Financial Analytics (Actuaries, Operations Research Analysts)

**Career Transition Pathways:**
- Software Developer → Data Scientist
- IT Support → Information Security Analyst
- Registered Nurse → Nurse Practitioner
- Electrician → Wind Turbine Technician
- Financial Analyst → Actuary

---

## Performance Considerations

- **Resume Upload:** 5-10 seconds (LLM parsing)
- **Career Analysis:** 10-15 seconds (LLM + matching)
- **Resume Rewriting:** 8-12 seconds (LLM generation)
- **Total Flow:** 25-40 seconds end-to-end

Implement proper loading states and progress indicators for optimal UX.
