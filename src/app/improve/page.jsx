"use client";

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ImprovePage() {
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);

  async function runAgent() {
    if (isRunning) return;

    setIsRunning(true);
    setStatus("Running AI agent. This may take some time for long pleadings...");
    setError("");
    setResults(null);

    try {
      const body = {
        messages: [
          {
            role: "user",
            content:
              "Begin improving the uploaded pleading now. Process all pages from start to finish using the tools.",
          },
        ],
      };

      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Agent request failed");
      }

      // CRITICAL: Consume the entire streaming response to allow all tool calls to execute.
      // Tool executions happen as the stream is read; if we don't read it, the agent stops early.
      if (response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          // Decode chunk but don't display it (we only care about side effects: write_page calls)
          decoder.decode(value, { stream: true });
        }
      }

      // Once the agent has finished, fetch the improved pages from the server-side memory store.
      const resultsRes = await fetch("/api/results");
      if (!resultsRes.ok) {
        throw new Error("Failed to load improved pages from server memory.");
      }

      const data = await resultsRes.json();
      console.log("Results: ", data);
      setResults(data);
      setStatus("Agent run finished. Improved pages are shown below.");
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Unexpected error while running the agent."
      );
      setStatus("");
    } finally {
      setIsRunning(false);
    }
  }

  const hasResults =
    results &&
    Array.isArray(results.originalPages) &&
    results.originalPages.length > 0;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
      <header className="border-b border-zinc-800 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">
            AI Pleading Improver — Run Agent
          </h1>
          <p className="text-xs text-zinc-400">
            Upload once, then run the agent here. Results are kept only in
            memory and disappear on refresh.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => router.push("/upload")}
            className="text-xs rounded-md border border-zinc-700 px-3 py-1 hover:bg-zinc-800"
          >
            Back to Upload
          </button>
        </div>
      </header>

      <main className="flex-1 px-4 py-4 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-medium mb-1">
              Run improvement agent
            </h2>
            <p className="text-xs text-zinc-400">
              The GPT Tool-Agent will read all pages via{" "}
              <code className="mx-1 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px]">
                get_page
              </code>
              and rewrite each one via{" "}
              <code className="mx-1 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px]">
                write_page
              </code>
              , then we&apos;ll show the improved pages below.
            </p>
          </div>
          <button
            onClick={runAgent}
            disabled={isRunning}
            className="inline-flex items-center justify-center rounded-md bg-emerald-400 px-4 py-2 text-sm font-medium text-emerald-950 hover:bg-emerald-300 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isRunning ? "Running agent..." : "Run AI Agent"}
          </button>
        </div>

        {(status || error) && (
          <div className="text-xs">
            {status && <p className="text-zinc-300">{status}</p>}
            {error && <p className="text-red-400 mt-1">{error}</p>}
          </div>
        )}

        <section className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900/70 p-3 overflow-y-auto">
          {!hasResults ? (
            <p className="text-xs text-zinc-500">
              No improved pages loaded yet. Run the agent to see the original
              and improved pleading here. Results are not persisted and will be
              cleared on page refresh.
            </p>
          ) : (
            <div className="space-y-6 text-xs font-mono">
              <div className="flex items-center justify-between text-[11px] text-zinc-400">
                <span>
                  Pages improved:{" "}
                  <span className="font-mono text-zinc-100">
                    {results.improvedCount} / {results.totalPages}
                  </span>
                </span>
              </div>

              {results.originalPages.map((original, index) => {
                const pageNumber = index + 1;
                const improved = results.improvedPages[index] ?? "";
                const hasImproved = Boolean(improved);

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

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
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
                          Improved
                        </h3>
                        <pre className="whitespace-pre-wrap break-words text-zinc-200">
                          {improved || "<no improved text written for this page>"}
                        </pre>
                      </div>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}


