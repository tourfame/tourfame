import { PDFParse } from "pdf-parse";
import { convertPdfToImages, extractTextFromImages } from "./services/pdfToImage";

/**
 * Download and parse PDF from URL with smart fallback
 * First tries text extraction, then falls back to OCR if text is empty
 * @param pdfUrl - URL of the PDF file
 * @returns Extracted text content from PDF
 */
export async function extractTextFromPDF(pdfUrl: string): Promise<string> {
  try {
    console.log(`[PDF Parser] Downloading and parsing PDF from: ${pdfUrl}`);
    
    // Step 1: Try text extraction first
    let extractedText = "";
    try {
      // Download PDF with SSL verification disabled
      const https = await import('https');
      const agent = new https.Agent({ rejectUnauthorized: false });
      const response = await fetch(pdfUrl, { agent } as any);
      if (!response.ok) {
        throw new Error(`下載 PDF 失敗: ${response.statusText}`);
      }
      const pdfBuffer = Buffer.from(await response.arrayBuffer());
      
      const parser = new PDFParse({ data: pdfBuffer });
      const result = await parser.getText();
      extractedText = result.text.trim();
      console.log(`[PDF Parser] Text extraction result: ${extractedText.length} characters`);
    } catch (textError: any) {
      console.warn(`[PDF Parser] Text extraction failed:`, textError.message);
    }
    
    // Step 2: If text is empty or too short, use OCR
    // Threshold: 100 characters (adjustable based on testing)
    if (extractedText.length < 100) {
      console.log(`[PDF Parser] Text extraction yielded insufficient content (${extractedText.length} chars). Falling back to OCR...`);
      
      try {
        // Convert PDF to images (max 10 pages)
        const imageUrls = await convertPdfToImages(pdfUrl, 10);
        
        if (imageUrls.length === 0) {
          throw new Error("No images generated from PDF");
        }
        
        // Extract text from images using LLM Vision
        const ocrText = await extractTextFromImages(imageUrls);
        
        if (ocrText.length > extractedText.length) {
          console.log(`[PDF Parser] OCR successful: ${ocrText.length} characters extracted`);
          return ocrText;
        }
      } catch (ocrError: any) {
        console.error(`[PDF Parser] OCR fallback failed:`, ocrError.message);
        // Continue with whatever text we have
      }
    }
    
    if (extractedText.length === 0) {
      throw new Error("無法從 PDF 中提取文字（文字提取和 OCR 識別均失敗）");
    }
    
    console.log(`[PDF Parser] Final result: ${extractedText.length} characters`);
    return extractedText;
    
  } catch (error: any) {
    console.error(`[PDF Parser] Error extracting text from PDF:`, error);
    throw new Error(`PDF 解析失敗：${error.message}`);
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
    throw new Error(`PDF 解析失敗：${error.message}`);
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
