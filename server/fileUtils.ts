import { exec } from "child_process";
import { promisify } from "util";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";

const execAsync = promisify(exec);

/**
 * Extract text from PDF buffer using pdftotext command-line utility
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const tempPdfPath = join(tmpdir(), `resume-${Date.now()}.pdf`);
  const tempTxtPath = join(tmpdir(), `resume-${Date.now()}.txt`);
  
  try {
    // Write buffer to temporary PDF file
    await writeFile(tempPdfPath, buffer);
    
    // Use pdftotext to extract text
    await execAsync(`pdftotext "${tempPdfPath}" "${tempTxtPath}"`);
    
    // Read the extracted text
    const { readFile } = await import("fs/promises");
    const text = await readFile(tempTxtPath, "utf-8");
    
    // Clean up temporary files
    await unlink(tempPdfPath).catch(() => {});
    await unlink(tempTxtPath).catch(() => {});
    
    return text;
  } catch (error) {
    // Clean up on error
    await unlink(tempPdfPath).catch(() => {});
    await unlink(tempTxtPath).catch(() => {});
    throw new Error(`Failed to extract text from PDF: ${error}`);
  }
}

/**
 * Extract text from plain text file
 */
export function extractTextFromPlainText(buffer: Buffer): string {
  return buffer.toString("utf-8");
}

/**
 * Validate file type for resume upload
 */
export function validateResumeFile(filename: string, mimeType: string): boolean {
  const allowedExtensions = [".pdf", ".txt"];
  const allowedMimeTypes = ["application/pdf", "text/plain"];
  
  const hasValidExtension = allowedExtensions.some(ext => 
    filename.toLowerCase().endsWith(ext)
  );
  
  const hasValidMimeType = allowedMimeTypes.includes(mimeType);
  
  return hasValidExtension && hasValidMimeType;
}

/**
 * Generate random suffix for file keys to prevent enumeration
 */
export function randomSuffix(): string {
  return Math.random().toString(36).substring(2, 15);
}
