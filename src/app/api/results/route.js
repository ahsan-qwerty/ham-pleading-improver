import { getOriginalPages, getImprovedPages, memoryStore } from "@/lib/file/storage";

export const runtime = "nodejs";

export async function GET() {
  const originalPages = getOriginalPages();
  const improvedPages = getImprovedPages();

  console.log("[API /api/results] current memory store snapshot", {
    totalPages: memoryStore.totalPages,
    originalCount: originalPages.length,
    improvedCount: Object.keys(memoryStore.improved).length,
    improvedPagesArrayLength: improvedPages.length,
  });

  return new Response(
    JSON.stringify({
      originalPages,
      improvedPages,
      totalPages: memoryStore.totalPages || originalPages.length,
      improvedCount: Object.keys(memoryStore.improved).length,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}


