import * as pdfParseModule from "pdf-parse";
import mammoth from "mammoth";

function chunkText(text, chunkSize = 1500) {
  const chunks = [];
  let index = 0;

  while (index < text.length) {
    chunks.push(text.slice(index, index + chunkSize));
    index += chunkSize;
  }

  return chunks;
}

function splitPdfTextIntoPages(text) {
  // pdf-parse often separates pages with form-feed characters.
  // Fallback to chunking if that doesn't produce multiple pages.
  const byFormFeed = text.split("\f").map((page) => page.trim()).filter(Boolean);
  if (byFormFeed.length > 1) {
    return byFormFeed;
  }

  return chunkText(text);
}

export async function parseToPages(
  buffer,
  filename,
  mimeType
) {
  const extension = filename.split(".").pop()?.toLowerCase();

  if (extension === "pdf" || mimeType === "application/pdf") {
    // Support both default and named exports for pdf-parse across versions.
    const pdfParseFn = pdfParseModule.default || pdfParseModule;
    const data = await pdfParseFn(buffer);
    return splitPdfTextIntoPages(data.text || "");
  }

  if (extension === "docx" || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    const { value } = await mammoth.extractRawText({ buffer });
    return chunkText(value || "");
  }

  // Default to treating everything else as plain text.
  const text = buffer.toString("utf-8");
  return chunkText(text);
}


