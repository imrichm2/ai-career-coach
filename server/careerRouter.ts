import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { storagePut } from "./storage.js";
import { 
  createResume, 
  getUserResumes, 
  getResumeById,
  createCareerAnalysis,
  getUserAnalyses,
  getAnalysisById,
  createRewrittenResume,
  getRewrittenResumeByAnalysisId,
  createSavedScenario,
  getUserSavedScenarios,
  getSavedScenarioById,
  updateSavedScenario,
  deleteSavedScenario
} from "./db";
import { extractTextFromPDF, extractTextFromPlainText, randomSuffix, validateResumeFile } from "./fileUtils";
import { parseResume } from "./resumeParser";
import { analyzeCareerTransition } from "./careerAnalyzer";
import { rewriteResumeForRole } from "./resumeRewriter";

export const careerRouter = router({
  /**
   * Upload and parse resume
   */
  uploadResume: protectedProcedure
    .input(z.object({
      fileName: z.string(),
      fileData: z.string(), // base64 encoded file data
      mimeType: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      // Validate file type
      if (!validateResumeFile(input.fileName, input.mimeType)) {
        throw new Error("Invalid file type. Only PDF and TXT files are supported.");
      }

      // Decode base64 file data
      const fileBuffer = Buffer.from(input.fileData, "base64");

      // Check file size (max 5MB)
      if (fileBuffer.length > 5 * 1024 * 1024) {
        throw new Error("File size exceeds 5MB limit.");
      }

      // Upload to S3
      const fileKey = `resumes/${ctx.user.id}/${input.fileName}-${randomSuffix()}`;
      const { url: fileUrl } = await storagePut(fileKey, fileBuffer, input.mimeType);

      // Extract text from file
      let resumeText: string;
      if (input.mimeType === "application/pdf") {
        resumeText = await extractTextFromPDF(fileBuffer);
      } else {
        resumeText = extractTextFromPlainText(fileBuffer);
      }

      // Parse resume using LLM
      const parsed = await parseResume(resumeText);

      // Save to database
      const result = await createResume({
        userId: ctx.user.id,
        originalFileName: input.fileName,
        fileKey,
        fileUrl,
        parsedContent: JSON.stringify(parsed)
      });

      const insertId = (result as any).insertId || 0;
      return {
        success: true,
        resumeId: Number(insertId),
        parsed
      };
    }),

  /**
   * Get user's resumes
   */
  listResumes: protectedProcedure
    .query(async ({ ctx }) => {
      const resumes = await getUserResumes(ctx.user.id);
      return resumes.map(r => ({
        ...r,
        parsedContent: r.parsedContent ? JSON.parse(r.parsedContent) : null
      }));
    }),

  /**
   * Get specific resume
   */
  getResume: protectedProcedure
    .input(z.object({ resumeId: z.number() }))
    .query(async ({ ctx, input }) => {
      const resume = await getResumeById(input.resumeId);
      
      if (!resume) {
        throw new Error("Resume not found");
      }

      if (resume.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return {
        ...resume,
        parsedContent: resume.parsedContent ? JSON.parse(resume.parsedContent) : null
      };
    }),

  /**
   * Analyze career transition
   */
  analyzeCareer: protectedProcedure
    .input(z.object({ resumeId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const resume = await getResumeById(input.resumeId);
      
      if (!resume) {
        throw new Error("Resume not found");
      }

      if (resume.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      if (!resume.parsedContent) {
        throw new Error("Resume has not been parsed");
      }

      const parsed = JSON.parse(resume.parsedContent);
      const analysis = await analyzeCareerTransition(parsed);

      // Save analysis to database
      const result = await createCareerAnalysis({
        resumeId: input.resumeId,
        userId: ctx.user.id,
        currentRole: analysis.currentRole,
        currentIndustry: analysis.currentIndustry,
        targetRole: analysis.targetRole,
        targetIndustry: analysis.targetIndustry,
        growthRate: analysis.growthRate,
        medianSalary: analysis.medianSalary,
        skillsGap: JSON.stringify(analysis.skillsGap),
        educationRequired: analysis.educationRequired,
        educationCost: analysis.educationCost,
        educationDuration: analysis.educationDuration,
        transitionPath: JSON.stringify({
          rationale: analysis.transitionRationale,
          careerPath: analysis.careerPath
        })
      });

      const insertId = (result as any).insertId || 0;
      return {
        success: true,
        analysisId: Number(insertId),
        analysis
      };
    }),

  /**
   * Get user's career analyses
   */
  listAnalyses: protectedProcedure
    .query(async ({ ctx }) => {
      const analyses = await getUserAnalyses(ctx.user.id);
      return analyses.map(a => ({
        ...a,
        skillsGap: a.skillsGap ? JSON.parse(a.skillsGap) : [],
        transitionPath: a.transitionPath ? JSON.parse(a.transitionPath) : null
      }));
    }),

  /**
   * Get specific analysis
   */
  getAnalysis: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .query(async ({ ctx, input }) => {
      const analysis = await getAnalysisById(input.analysisId);
      
      if (!analysis) {
        throw new Error("Analysis not found");
      }

      if (analysis.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return {
        ...analysis,
        skillsGap: analysis.skillsGap ? JSON.parse(analysis.skillsGap) : [],
        transitionPath: analysis.transitionPath ? JSON.parse(analysis.transitionPath) : null
      };
    }),

  /**
   * Generate rewritten resume
   */
  rewriteResume: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const analysis = await getAnalysisById(input.analysisId);
      
      if (!analysis) {
        throw new Error("Analysis not found");
      }

      if (analysis.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Get the original resume
      const resume = await getResumeById(analysis.resumeId);
      if (!resume || !resume.parsedContent) {
        throw new Error("Resume not found or not parsed");
      }

      const parsed = JSON.parse(resume.parsedContent);
      const analysisData = {
        currentRole: analysis.currentRole || "",
        currentIndustry: analysis.currentIndustry || "",
        targetRole: analysis.targetRole,
        targetIndustry: analysis.targetIndustry,
        growthRate: analysis.growthRate || "",
        medianSalary: analysis.medianSalary || "",
        skillsGap: analysis.skillsGap ? JSON.parse(analysis.skillsGap) : [],
        educationRequired: analysis.educationRequired || "",
        educationCost: analysis.educationCost || "",
        educationDuration: analysis.educationDuration || "",
        transitionRationale: analysis.transitionPath ? JSON.parse(analysis.transitionPath).rationale : "",
        careerPath: analysis.transitionPath ? JSON.parse(analysis.transitionPath).careerPath : {}
      };

      // Generate rewritten resume
      const rewrittenContent = await rewriteResumeForRole(parsed, analysisData);

      // Save to database
      const result = await createRewrittenResume({
        analysisId: input.analysisId,
        userId: ctx.user.id,
        content: rewrittenContent,
        targetRole: analysis.targetRole
      });

      const insertId = (result as any).insertId || 0;
      return {
        success: true,
        rewrittenResumeId: Number(insertId),
        content: rewrittenContent
      };
    }),

  /**
   * Get rewritten resume by analysis ID
   */
  getRewrittenResume: protectedProcedure
    .input(z.object({ analysisId: z.number() }))
    .query(async ({ ctx, input }) => {
      const rewritten = await getRewrittenResumeByAnalysisId(input.analysisId);
      
      if (!rewritten) {
        return null;
      }

      if (rewritten.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return rewritten;
    }),

  /**
   * Save a scenario for comparison
   */
  saveScenario: protectedProcedure
    .input(z.object({ 
      analysisId: z.number(),
      scenarioName: z.string(),
      notes: z.string().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const analysis = await getAnalysisById(input.analysisId);
      
      if (!analysis) {
        throw new Error("Analysis not found");
      }

      if (analysis.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      const result = await createSavedScenario({
        userId: ctx.user.id,
        analysisId: input.analysisId,
        scenarioName: input.scenarioName,
        notes: input.notes
      });

      const insertId = (result as any).insertId || 0;
      return {
        success: true,
        scenarioId: Number(insertId)
      };
    }),

  /**
   * Get user's saved scenarios
   */
  listScenarios: protectedProcedure
    .query(async ({ ctx }) => {
      return await getUserSavedScenarios(ctx.user.id);
    }),

  /**
   * Get specific saved scenario
   */
  getScenario: protectedProcedure
    .input(z.object({ scenarioId: z.number() }))
    .query(async ({ ctx, input }) => {
      const scenario = await getSavedScenarioById(input.scenarioId);
      
      if (!scenario) {
        throw new Error("Scenario not found");
      }

      if (scenario.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return scenario;
    }),

  /**
   * Update saved scenario
   */
  updateScenario: protectedProcedure
    .input(z.object({ 
      scenarioId: z.number(),
      scenarioName: z.string().optional(),
      notes: z.string().optional()
    }))
    .mutation(async ({ ctx, input }) => {
      const scenario = await getSavedScenarioById(input.scenarioId);
      
      if (!scenario) {
        throw new Error("Scenario not found");
      }

      if (scenario.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      await updateSavedScenario(input.scenarioId, {
        scenarioName: input.scenarioName,
        notes: input.notes
      });

      return { success: true };
    }),

  /**
   * Delete saved scenario
   */
  deleteScenario: protectedProcedure
    .input(z.object({ scenarioId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const scenario = await getSavedScenarioById(input.scenarioId);
      
      if (!scenario) {
        throw new Error("Scenario not found");
      }

      if (scenario.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      await deleteSavedScenario(input.scenarioId);

      return { success: true };
    })
});
