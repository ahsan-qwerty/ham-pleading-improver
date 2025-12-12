export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center px-4">
      <main className="w-full max-w-3xl rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold mb-2">
            AI Pleading Improver (Tool-Based Demo)
          </h1>
          <p className="text-sm text-zinc-400">
            This Next.js app demonstrates a GPT-5.1 tool agent that improves legal pleadings
            page-by-page using explicit tools, with full transparency into its steps.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <a
            href="/upload"
            className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 hover:bg-zinc-800/80 transition-colors"
          >
            <h2 className="font-medium mb-1">1. Upload</h2>
            <p className="text-xs text-zinc-400">
              Upload a PDF, DOCX, or TXT pleading. The server splits it into pages.
            </p>
          </a>
          <a
            href="/improve"
            className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 hover:bg-zinc-800/80 transition-colors"
          >
            <h2 className="font-medium mb-1">2. Run Agent</h2>
            <p className="text-xs text-zinc-400">
              Trigger the GPT-5.1 Tool-Agent to read, plan, rewrite per page, and validate.
            </p>
          </a>
          <a
            href="/results"
            className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 hover:bg-zinc-800/80 transition-colors"
          >
            <h2 className="font-medium mb-1">3. Inspect Results</h2>
            <p className="text-xs text-zinc-400">
              Review original vs. improved pages and simple line-level diffs.
            </p>
          </a>
        </div>

        <div className="text-xs text-zinc-500 space-y-1">
          <p>
            All improvements are written via the{" "}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-[10px]">
              write_page
            </code>{" "}
            tool after a global plan step. The judge profile is loaded from a static
            config file and embedded into the system prompt.
          </p>
          <p>
            This makes hallucinations and reasoning attributable to the model itself,
            not to hidden server-side logic.
          </p>
        </div>
      </main>
    </div>
  );
}
