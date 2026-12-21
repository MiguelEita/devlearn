import { extractText } from "unpdf";
import mammoth from "mammoth";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_EXTRACTED_CHARS = 15000;

const TEXT_EXTENSIONS = new Set([
  ".txt",
  ".md",
  ".markdown",
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".py",
  ".sql",
  ".json",
  ".html",
  ".css",
  ".java",
  ".c",
  ".cpp",
  ".cs",
  ".go",
  ".rs",
  ".csv",
]);

function getExtension(fileName: string): string {
  const dotIdx = fileName.lastIndexOf(".");
  return dotIdx >= 0 ? fileName.slice(dotIdx).toLowerCase() : "";
}

function cleanExtractedText(raw: string): string {
  return raw
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface ExtractedStudyFile {
  text: string;
  fileName: string;
  fileType: "pdf" | "docx" | "text";
  pages?: number;
  originalLength: number;
  truncated: boolean;
}

export async function extractStudyFile(file: File): Promise<ExtractedStudyFile> {
  if (file.size === 0) {
    throw new Error("O arquivo enviado está vazio.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("O arquivo excede o limite máximo de 5 MB.");
  }

  const ext = getExtension(file.name);
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  let rawText = "";
  let fileType: "pdf" | "docx" | "text" = "text";
  let pages: number | undefined;

  if (ext === ".pdf" || file.type === "application/pdf") {
    fileType = "pdf";
    const result = await extractText(new Uint8Array(arrayBuffer), { mergePages: true });
    rawText = Array.isArray(result.text) ? result.text.join("\n\n") : String(result.text ?? "");
    pages = typeof result.totalPages === "number" ? result.totalPages : undefined;

    if (cleanExtractedText(rawText).length < 20) {
      throw new Error(
        "Não foi possível extrair texto deste PDF (ele pode ser um PDF escaneado como imagem). Tente um PDF com texto selecionável ou cole o conteúdo manualmente."
      );
    }
  } else if (
    ext === ".docx" ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    fileType = "docx";
    const result = await mammoth.extractRawText({ buffer });
    rawText = result.value ?? "";
  } else if (TEXT_EXTENSIONS.has(ext) || file.type.startsWith("text/")) {
    fileType = "text";
    rawText = buffer.toString("utf8");
  } else {
    throw new Error(
      "Formato não suportado. Envie arquivos PDF (.pdf), Word (.docx), Markdown (.md), Texto (.txt) ou arquivos de código."
    );
  }

  const cleaned = cleanExtractedText(rawText);
  if (cleaned.length < 20) {
    throw new Error("O arquivo precisa conter pelo menos 20 caracteres de texto útil.");
  }

  const truncated = cleaned.length > MAX_EXTRACTED_CHARS;
  const text = truncated ? cleaned.slice(0, MAX_EXTRACTED_CHARS) : cleaned;

  return {
    text,
    fileName: file.name,
    fileType,
    pages,
    originalLength: cleaned.length,
    truncated,
  };
}
