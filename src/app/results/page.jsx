import { getOriginalPages, getImprovedPages, memoryStore } from "@/lib/file/storage";

function computeLineDiff(original, improved) {
  const oLines = original.split("\n");
  const iLines = improved.split("\n");
  const max = Math.max(oLines.length, iLines.length);
  const result = [];

  for (let idx = 0; idx < max; idx++) {
    const o = oLines[idx] ?? "";
    const i = iLines[idx] ?? "";
    if (o === i) {
      result.push({ type: "same", text: o });
    } else {
      if (o) result.push({ type: "removed", text: o });
      if (i) result.push({ type: "added", text: i });
    }
  }

  return result;
}

export default function ResultsPage() {
  const originalPages = getOriginalPages();
  const improvedPages = getImprovedPages();
  const totalPages = memoryStore.totalPages || originalPages.length;

  if (!originalPages.length) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-50 px-4">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-semibold mb-2">No pleading loaded</h1>
          <p className="text-sm text-zinc-400 mb-4">
            Upload a pleading and run the AI agent first. Then you can inspect page-by-page diffs here.
          </p>
          <a
            href="/upload"
            className="inline-flex items-center justify-center rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-white/90"
          >
            Go to Upload
          </a>
        </div>
      </div>
    );
  }

  const pageCount = totalPages || Math.max(originalPages.length, improvedPages.length);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">
            AI Pleading Improver — Results
          </h1>
          <p className="text-xs text-zinc-400">
            Side-by-side view of original vs. improved pages, with simple line-level diffs.
          </p>
        </div>
        <nav className="flex gap-2">
          <a
            href="/upload"
            className="text-xs rounded-md border border-zinc-700 px-3 py-1 hover:bg-zinc-800"
          >
            Upload
          </a>
          <a
            href="/improve"
            className="text-xs rounded-md border border-zinc-700 px-3 py-1 hover:bg-zinc-800"
          >
            Run Agent
          </a>
        </nav>
      </header>

      <main className="flex-1 px-4 py-4 space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-zinc-400">
            Pages improved:{" "}
            <span className="font-mono text-zinc-100">
              {Object.keys(memoryStore.improved).length} / {pageCount}
            </span>
          </p>
          <p className="text-xs text-zinc-500">
            All improvements were written via the{" "}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px]">
              write_page
            </code>{" "}
            tool.
          </p>
        </div>

        <div className="space-y-6">
          {Array.from({ length: pageCount }).map((_, index) => {
            const pageNumber = index + 1;
            const original = originalPages[index] ?? "";
            const improved = improvedPages[index] ?? "";
            const hasImproved = Boolean(improved);
            const diff = hasImproved
              ? computeLineDiff(original, improved)
              : computeLineDiff(original, original);

            return (
              <section
                key={pageNumber}
                className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3"
              >
                <header className="mb-2 flex items-center justify-between">
                  <h2 className="text-sm font-medium">
                    Page {pageNumber}
                  </h2>
                  <span className="text-[10px] uppercase tracking-wide text-zinc-400">
                    {hasImproved ? "Improved" : "Pending improvement"}
                  </span>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="rounded border border-zinc-800 bg-black/70 p-2">
                    <h3 className="mb-1 text-[11px] font-semibold text-zinc-300">
                      Original
                    </h3>
                    <pre className="whitespace-pre-wrap break-words text-zinc-200">
                      {original || "<empty page>"}
                    </pre>
                  </div>

                  <div className="rounded border border-zinc-800 bg-black/70 p-2">
                    <h3 className="mb-1 text-[11px] font-semibold text-zinc-300">
                      Improved (line diff)
                    </h3>
                    <pre className="whitespace-pre-wrap break-words">
                      {diff.map((line, idx) => {
                        if (line.type === "same") {
                          return (
                            <span key={idx} className="text-zinc-200">
                              {line.text}
                              {"\n"}
                            </span>
                          );
                        }
                        if (line.type === "removed") {
                          return (
                            <span key={idx} className="bg-red-900/40 text-red-200 line-through">
                              {line.text}
                              {"\n"}
                            </span>
                          );
                        }
                        return (
                          <span key={idx} className="bg-emerald-900/40 text-emerald-200">
                            {line.text}
                            {"\n"}
                          </span>
                        );
                      })}
                    </pre>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}


