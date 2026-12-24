import pdfParse from "pdf-parse";
import { AppError } from "../middleware/errors.js";

export async function extractPdfText(buffer) {
  let result;
  try {
    result = await pdfParse(buffer);
  } catch (error) {
    throw new AppError(422, "This PDF could not be read. Try exporting it as a text-based PDF.", "PDF_PARSE_FAILED");
  }
  const text = result.text.replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();
  if (text.length < 40) {
    throw new AppError(422, "No readable text was found in the PDF. Scanned-image resumes need OCR.", "PDF_TEXT_MISSING");
  }
  return text.slice(0, 100000);
}
