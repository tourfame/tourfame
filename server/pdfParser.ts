import { PDFParse } from "pdf-parse";

/**
 * Download and parse PDF from URL
 * @param pdfUrl - URL of the PDF file
 * @returns Extracted text content from PDF
 */
export async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  try {
    console.log(`[PDF Parser] Downloading and parsing PDF from: ${pdfUrl}`);
    
    // Create parser with URL
    const parser = new PDFParse({ url: pdfUrl });
    
    // Extract text
    const result = await parser.getText();
    
    console.log(`[PDF Parser] PDF parsed successfully, text length: ${result.text.length}`);
    
    return result.text;
  } catch (error: any) {
    console.error(`[PDF Parser] Error extracting text from PDF:`, error);
    throw new Error(`PDF parsing failed: ${error.message}`);
  }
}

/**
 * Extract text from PDF buffer
 * @param buffer - PDF file buffer
 * @returns Extracted text content from PDF
 */
export async function extractTextFromPDFBuffer(buffer: Buffer): Promise<string> {
  try {
    console.log(`[PDF Parser] Parsing PDF from buffer, size: ${buffer.length} bytes`);
    
    // Create parser with buffer
    const parser = new PDFParse({ data: buffer });
    
    // Extract text
    const result = await parser.getText();
    
    console.log(`[PDF Parser] PDF parsed successfully, text length: ${result.text.length}`);
    
    return result.text;
  } catch (error: any) {
    console.error(`[PDF Parser] Error extracting text from PDF buffer:`, error);
    throw new Error(`PDF parsing failed: ${error.message}`);
  }
}

/**
 * Check if URL is a PDF file
 * @param url - URL to check
 * @returns True if URL points to a PDF file
 */
export function isPDFUrl(url: string): boolean {
  const urlLower = url.toLowerCase();
  return urlLower.endsWith('.pdf') || urlLower.includes('.pdf?');
}

/**
 * Find PDF links in HTML content
 * @param html - HTML content to search
 * @param baseUrl - Base URL for resolving relative links
 * @returns Array of PDF URLs found
 */
export function findPDFLinks(html: string, baseUrl: string): string[] {
  const pdfLinks: string[] = [];
  
  // Match href attributes that point to PDF files
  const hrefRegex = /href=["']([^"']+\.pdf[^"']*)["']/gi;
  let match;
  
  while ((match = hrefRegex.exec(html)) !== null) {
    const pdfUrl = match[1];
    
    // Resolve relative URLs
    try {
      const absoluteUrl = new URL(pdfUrl, baseUrl).href;
      if (!pdfLinks.includes(absoluteUrl)) {
        pdfLinks.push(absoluteUrl);
      }
    } catch (error) {
      console.warn(`[PDF Parser] Invalid PDF URL: ${pdfUrl}`);
    }
  }
  
  console.log(`[PDF Parser] Found ${pdfLinks.length} PDF links in HTML`);
  return pdfLinks;
}
