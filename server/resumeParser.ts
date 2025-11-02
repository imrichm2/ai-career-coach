import { invokeLLM } from "./_core/llm";

export interface ParsedResume {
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
}

/**
 * Parse resume text using LLM with structured output
 */
export async function parseResume(resumeText: string): Promise<ParsedResume> {
  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are an expert resume parser. Extract structured information from resumes accurately and comprehensively."
      },
      {
        role: "user",
        content: `Parse the following resume and extract all relevant information:\n\n${resumeText}`
      }
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "parsed_resume",
        strict: true,
        schema: {
          type: "object",
          properties: {
            contactInfo: {
              type: "object",
              properties: {
                name: { type: "string", description: "Full name of the candidate" },
                email: { type: "string", description: "Email address" },
                phone: { type: "string", description: "Phone number" },
                location: { type: "string", description: "City and state/country" },
                linkedin: { type: "string", description: "LinkedIn profile URL" }
              },
              required: ["name", "email", "phone", "location", "linkedin"],
              additionalProperties: false
            },
            summary: {
              type: "string",
              description: "Professional summary or objective statement"
            },
            experience: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  company: { type: "string", description: "Company name" },
                  title: { type: "string", description: "Job title" },
                  duration: { type: "string", description: "Employment duration (e.g., 'Jan 2020 - Present')" },
                  achievements: {
                    type: "array",
                    items: { type: "string" },
                    description: "Key achievements and responsibilities"
                  }
                },
                required: ["company", "title", "duration", "achievements"],
                additionalProperties: false
              }
            },
            education: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  institution: { type: "string", description: "School or university name" },
                  degree: { type: "string", description: "Degree type (e.g., 'Bachelor of Science')" },
                  field: { type: "string", description: "Field of study" },
                  year: { type: "string", description: "Graduation year" }
                },
                required: ["institution", "degree", "field", "year"],
                additionalProperties: false
              }
            },
            skills: {
              type: "object",
              properties: {
                technical: {
                  type: "array",
                  items: { type: "string" },
                  description: "Technical skills (programming languages, tools, technologies)"
                },
                soft: {
                  type: "array",
                  items: { type: "string" },
                  description: "Soft skills (communication, leadership, etc.)"
                },
                certifications: {
                  type: "array",
                  items: { type: "string" },
                  description: "Professional certifications"
                }
              },
              required: ["technical", "soft", "certifications"],
              additionalProperties: false
            }
          },
          required: ["contactInfo", "summary", "experience", "education", "skills"],
          additionalProperties: false
        }
      }
    }
  });

  const content = response.choices[0].message.content;
  if (!content) {
    throw new Error("Failed to parse resume: empty response from LLM");
  }

  const contentText = typeof content === 'string' ? content : JSON.stringify(content);
  return JSON.parse(contentText) as ParsedResume;
}

/**
 * Extract current role from parsed resume
 */
export function extractCurrentRole(parsed: ParsedResume): string {
  if (parsed.experience.length > 0) {
    return parsed.experience[0].title;
  }
  return "Unknown";
}

/**
 * Extract all skills from parsed resume
 */
export function extractAllSkills(parsed: ParsedResume): string[] {
  return [
    ...parsed.skills.technical,
    ...parsed.skills.soft,
    ...parsed.skills.certifications
  ];
}
