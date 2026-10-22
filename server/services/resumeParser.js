
import { PDFParse } from "pdf-parse";

export const extractResumeText = async (fileBuffer) => {
  let parser;

  try {
    parser = new PDFParse({
      data: fileBuffer,
    });

    const result = await parser.getText();

    return result.text.trim();
  } catch (error) {
    console.error("Resume parsing error:", error);
    throw new Error("Unable to extract text from PDF resume");
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
};
