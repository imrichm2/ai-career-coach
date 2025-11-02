import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Career Coach Database Helpers

import { careerAnalyses, InsertCareerAnalysis, InsertResume, InsertRewrittenResume, resumes, rewrittenResumes } from "../drizzle/schema";
import { desc } from "drizzle-orm";

/**
 * Resume operations
 */
export async function createResume(resume: InsertResume) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(resumes).values(resume);
  return result;
}

export async function getUserResumes(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(resumes).where(eq(resumes.userId, userId)).orderBy(desc(resumes.createdAt));
}

export async function getResumeById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(resumes).where(eq(resumes.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/**
 * Career analysis operations
 */
export async function createCareerAnalysis(analysis: InsertCareerAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(careerAnalyses).values(analysis);
  return result;
}

export async function getUserAnalyses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(careerAnalyses).where(eq(careerAnalyses.userId, userId)).orderBy(desc(careerAnalyses.createdAt));
}

export async function getAnalysisById(id: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(careerAnalyses).where(eq(careerAnalyses.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/**
 * Rewritten resume operations
 */
export async function createRewrittenResume(rewrittenResume: InsertRewrittenResume) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(rewrittenResumes).values(rewrittenResume);
  return result;
}

export async function getRewrittenResumeByAnalysisId(analysisId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select().from(rewrittenResumes).where(eq(rewrittenResumes.analysisId, analysisId)).limit(1);
  return result.length > 0 ? result[0] : null;
}

/**
 * Saved Scenarios - for scenario comparison feature
 */
export async function createSavedScenario(data: {
  userId: number;
  analysisId: number;
  scenarioName: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { savedScenarios } = await import("../drizzle/schema");
  return await db.insert(savedScenarios).values(data);
}

export async function getUserSavedScenarios(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const { savedScenarios } = await import("../drizzle/schema");
  return await db.select().from(savedScenarios).where(eq(savedScenarios.userId, userId));
}

export async function getSavedScenarioById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const { savedScenarios } = await import("../drizzle/schema");
  const result = await db.select().from(savedScenarios).where(eq(savedScenarios.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSavedScenario(id: number, data: { scenarioName?: string; notes?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { savedScenarios } = await import("../drizzle/schema");
  return await db.update(savedScenarios).set(data).where(eq(savedScenarios.id, id));
}

export async function deleteSavedScenario(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const { savedScenarios } = await import("../drizzle/schema");
  return await db.delete(savedScenarios).where(eq(savedScenarios.id, id));
}
