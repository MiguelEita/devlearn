import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/current-user";
import { extractStudyFile } from "@/lib/extract-study-file";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Faça login para enviar arquivos de estudo." },
        { status: 401 }
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return NextResponse.json(
        { error: "Envie o arquivo via multipart/form-data." },
        { status: 400 }
      );
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Nenhum arquivo encontrado." }, { status: 400 });
    }

    const extracted = await extractStudyFile(file);

    return NextResponse.json({
      fileName: extracted.fileName,
      fileType: extracted.fileType,
      pages: extracted.pages,
      text: extracted.text,
      charCount: extracted.text.length,
      originalLength: extracted.originalLength,
      truncated: extracted.truncated,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível extrair o conteúdo do arquivo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
