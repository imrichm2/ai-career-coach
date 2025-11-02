import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Resumes table - stores uploaded resume files and parsed content
 */
export const resumes = mysqlTable("resumes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  originalFileName: varchar("originalFileName", { length: 255 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 1024 }).notNull(),
  parsedContent: text("parsedContent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Resume = typeof resumes.$inferSelect;
export type InsertResume = typeof resumes.$inferInsert;

/**
 * Career analyses table - stores AI-generated career transition recommendations
 */
export const careerAnalyses = mysqlTable("career_analyses", {
  id: int("id").autoincrement().primaryKey(),
  resumeId: int("resumeId").notNull(),
  userId: int("userId").notNull(),
  currentRole: varchar("currentRole", { length: 255 }),
  currentIndustry: varchar("currentIndustry", { length: 255 }),
  targetRole: varchar("targetRole", { length: 255 }).notNull(),
  targetIndustry: varchar("targetIndustry", { length: 255 }).notNull(),
  growthRate: varchar("growthRate", { length: 50 }),
  medianSalary: varchar("medianSalary", { length: 50 }),
  skillsGap: text("skillsGap"),
  educationRequired: varchar("educationRequired", { length: 255 }),
  educationCost: varchar("educationCost", { length: 100 }),
  educationDuration: varchar("educationDuration", { length: 100 }),
  transitionPath: text("transitionPath"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CareerAnalysis = typeof careerAnalyses.$inferSelect;
export type InsertCareerAnalysis = typeof careerAnalyses.$inferInsert;

/**
 * Rewritten resumes table - stores AI-generated resumes tailored for target roles
 */
export const rewrittenResumes = mysqlTable("rewritten_resumes", {
  id: int("id").autoincrement().primaryKey(),
  analysisId: int("analysisId").notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  targetRole: varchar("targetRole", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RewrittenResume = typeof rewrittenResumes.$inferSelect;
export type InsertRewrittenResume = typeof rewrittenResumes.$inferInsert;

/**
 * Saved scenarios for comparison
 */
export const savedScenarios = mysqlTable("saved_scenarios", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  analysisId: int("analysis_id").notNull(),
  scenarioName: varchar("scenario_name", { length: 255 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export type SavedScenario = typeof savedScenarios.$inferSelect;
export type InsertSavedScenario = typeof savedScenarios.$inferInsert;