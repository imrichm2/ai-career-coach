import { invokeLLM } from "./_core/llm";
import { ParsedResume } from "./resumeParser";
import { CareerPath, findBestCareerMatch, futureReadyPaths } from "./futureReadyData";

export interface CareerAnalysisResult {
  currentRole: string;
  currentIndustry: string;
  targetRole: string;
  targetIndustry: string;
  growthRate: string;
  medianSalary: string;
  skillsGap: Array<{
    skill: string;
    importance: string;
    acquisitionMethod: string;
  }>;
  educationRequired: string;
  educationCost: string;
  educationDuration: string;
  transitionRationale: string;
  careerPath: CareerPath;
}

/**
 * Analyze career transition opportunities using LLM and Future Ready data
 */
export async function analyzeCareerTransition(parsed: ParsedResume): Promise<CareerAnalysisResult> {
  // Extract current role and skills
  const currentRole = parsed.experience.length > 0 ? parsed.experience[0].title : "Unknown";
  const allSkills = [
    ...parsed.skills.technical,
    ...parsed.skills.soft,
    ...parsed.skills.certifications
  ];

  // Find best matching career path from Future Ready data
  const bestMatch = findBestCareerMatch(currentRole, allSkills);
  
  if (!bestMatch) {
    // Fallback to highest growth role if no match
    const fallback = futureReadyPaths[0]; // Data Scientist as default
    return await generateDetailedAnalysis(parsed, currentRole, allSkills, fallback);
  }

  return await generateDetailedAnalysis(parsed, currentRole, allSkills, bestMatch);
}

/**
 * Generate detailed career analysis using LLM
 */
async function generateDetailedAnalysis(
  parsed: ParsedResume,
  currentRole: string,
  allSkills: string[],
  targetPath: CareerPath
): Promise<CareerAnalysisResult> {
  
  const futureReadyContext = `
Future Ready Industries (based on WEF 2025 Report and BLS data):
- AI & Technology: Data Scientists (34% growth, $112,590), Information Security Analysts (29% growth, $124,910)
- Renewable Energy: Wind Turbine Technicians (50% growth, $62,580), Solar PV Installers (42% growth, $51,860)
- Healthcare: Nurse Practitioners (40% growth, $129,210), Physician Assistants (20% growth, $133,260)
- Financial Analytics: Actuaries (22% growth, $125,770), Operations Research Analysts (21% growth, $91,290)

Target Role: ${targetPath.role}
Industry: ${targetPath.industry}
Growth Rate: ${targetPath.growthRate}
Median Salary: ${targetPath.medianSalary}
Required Skills: ${targetPath.keySkills.join(", ")}
Education Required: ${targetPath.educationRequired}
Education Cost: ${targetPath.educationCost}
Education Duration: ${targetPath.educationDuration}
`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are a career transition expert specializing in Future Ready industries. Analyze resumes and provide actionable career transition recommendations with detailed skills gap analysis and educational pathways."
      },
      {
        role: "user",
        content: `Analyze this resume and provide a detailed career transition plan to the recommended role.

${futureReadyContext}

Current Resume Summary:
- Current Role: ${currentRole}
- Years of Experience: ${parsed.experience.length > 0 ? parsed.experience[0].duration : "Unknown"}
- Current Skills: ${allSkills.join(", ")}
- Education: ${parsed.education.map(e => `${e.degree} in ${e.field}`).join(", ")}

Provide a comprehensive career transition analysis.`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "career_analysis",
        strict: true,
        schema: {
          type: "object",
          properties: {
            currentIndustry: {
              type: "string",
              description: "The industry sector of the current role"
            },
            skillsGap: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  skill: { type: "string", description: "The skill that needs to be acquired" },
                  importance: { type: "string", description: "Why this skill is important (High/Medium/Low)" },
                  acquisitionMethod: { type: "string", description: "How to acquire this skill (online course, bootcamp, certification, etc.)" }
                },
                required: ["skill", "importance", "acquisitionMethod"],
                additionalProperties: false
              }
            },
            transitionRationale: {
              type: "string",
              description: "Detailed explanation of why this career transition makes sense, highlighting transferable skills and growth opportunities"
            }
          },
          required: ["currentIndustry", "skillsGap", "transitionRationale"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error("Failed to analyze career: empty response from LLM");
  }

  const contentText = typeof content === 'string' ? content : JSON.stringify(content);
  const llmResult = JSON.parse(contentText);

  return {
    currentRole,
    currentIndustry: llmResult.currentIndustry,
    targetRole: targetPath.role,
    targetIndustry: targetPath.industry,
    growthRate: targetPath.growthRate,
    medianSalary: targetPath.medianSalary,
    skillsGap: llmResult.skillsGap,
    educationRequired: targetPath.educationRequired,
    educationCost: targetPath.educationCost,
    educationDuration: targetPath.educationDuration,
    transitionRationale: llmResult.transitionRationale,
    careerPath: targetPath
  };
}
