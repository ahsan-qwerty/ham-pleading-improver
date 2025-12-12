
import { parseToPages } from "@/lib/file/parseToPages";
import { setOriginalPages } from "@/lib/file/storage";

export const runtime = "nodejs";

export async function POST(req) {
  const formData = await req.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return new Response(
      JSON.stringify({ error: "No file uploaded under field name 'file'." }),
      { status: 400 }
    );
  }
  const typedFile = file;

  const arrayBuffer = await typedFile.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const pages = await parseToPages(buffer, typedFile.name, typedFile.type);

  if (!pages.length) {
    return new Response(
      JSON.stringify({ error: "Could not extract any text from the uploaded file." }),
      { status: 400 }
    );
  }

  setOriginalPages(pages);

  return new Response(JSON.stringify({ pageCount: pages.length }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}


