import { invokeLLM } from "./_core/llm";
import { ParsedResume } from "./resumeParser";
import { CareerAnalysisResult } from "./careerAnalyzer";

/**
 * Rewrite resume tailored for target role using LLM
 */
export async function rewriteResumeForRole(
  parsed: ParsedResume,
  analysis: CareerAnalysisResult
): Promise<string> {
  
  const skillsGapSummary = analysis.skillsGap
    .map(sg => `- ${sg.skill} (${sg.importance})`)
    .join("\n");

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: `You are a professional resume writer specializing in career transitions to Future Ready industries. 
Your goal is to rewrite resumes to highlight transferable skills and reframe experience for the target role.
Write in a professional, achievement-oriented style using action verbs and quantifiable results.
Format the resume in clean Markdown with clear sections.`
      },
      {
        role: "user",
        content: `Rewrite this resume to target the role of ${analysis.targetRole} in the ${analysis.targetIndustry} industry.

**Original Resume Data:**
Name: ${parsed.contactInfo.name}
Email: ${parsed.contactInfo.email}
Phone: ${parsed.contactInfo.phone}
Location: ${parsed.contactInfo.location}
LinkedIn: ${parsed.contactInfo.linkedin}

Current Summary: ${parsed.summary}

Experience:
${parsed.experience.map(exp => `
**${exp.title}** at ${exp.company} (${exp.duration})
${exp.achievements.map(a => `- ${a}`).join("\n")}
`).join("\n")}

Education:
${parsed.education.map(edu => `- ${edu.degree} in ${edu.field}, ${edu.institution} (${edu.year})`).join("\n")}

Current Skills:
Technical: ${parsed.skills.technical.join(", ")}
Soft: ${parsed.skills.soft.join(", ")}
Certifications: ${parsed.skills.certifications.join(", ")}

**Target Role Information:**
Role: ${analysis.targetRole}
Industry: ${analysis.targetIndustry}
Growth Rate: ${analysis.growthRate}
Median Salary: ${analysis.medianSalary}

**Skills Gap to Address:**
${skillsGapSummary}

**Transition Rationale:**
${analysis.transitionRationale}

**Instructions:**
1. Write a compelling professional summary that positions the candidate for the ${analysis.targetRole} role
2. Reframe work experience to emphasize transferable skills relevant to ${analysis.targetIndustry}
3. Reorganize the skills section to prioritize skills needed for ${analysis.targetRole}
4. Add a "Career Transition Goals" section explaining the move to ${analysis.targetIndustry}
5. Keep all factual information accurate - do not fabricate experience
6. Use achievement-oriented language with metrics where available
7. Format in professional Markdown

Generate the complete rewritten resume now.`
      }
    ]
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error("Failed to rewrite resume: empty response from LLM");
  }

  return typeof content === 'string' ? content : JSON.stringify(content);
}
