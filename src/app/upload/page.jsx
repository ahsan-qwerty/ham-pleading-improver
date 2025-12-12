"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [pageCount, setPageCount] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file) {
      setStatus("Please select a PDF, DOCX, or TXT file.");
      return;
    }

    setIsUploading(true);
    setStatus("Uploading and parsing document...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        setStatus(error.error || "Upload failed. Please try again.");
        setIsUploading(false);
        return;
      }

      const data = await res.json();
      setPageCount(data.pageCount);
      setStatus(`Document parsed into ${data.pageCount} page(s).`);

      // Briefly show the success message, then move to the improve page.
      setTimeout(() => {
        router.push("/improve");
      }, 800);
    } catch (error) {
      console.error(error);
      setStatus("Unexpected error during upload.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center px-4">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900/80 p-8 shadow-xl">
        <h1 className="text-2xl font-semibold mb-2">
          Upload Legal Pleading
        </h1>
        <p className="text-sm text-zinc-400 mb-6">
          Upload a long pleading as PDF, DOCX, or TXT. The AI agent will later
          read it page-by-page using tools and improve it transparently.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Pleading file
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={(event) => {
                const selected = event.target.files?.[0] ?? null;
                setFile(selected);
                setPageCount(null);
                setStatus(null);
              }}
              className="block w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-zinc-900 hover:file:bg-white/90"
            />
            <p className="mt-1 text-xs text-zinc-500">
              Accepted formats: PDF, DOCX, TXT. The document will be split into logical pages on the server.
            </p>
          </div>

          <button
            type="submit"
            disabled={isUploading || !file}
            className="inline-flex items-center justify-center rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? "Uploading..." : "Upload & Parse"}
          </button>
        </form>

        <div className="mt-4 min-h-[2rem] text-sm">
          {status && <p>{status}</p>}
          {pageCount !== null && (
            <p className="text-xs text-zinc-500 mt-1">
              Once parsing is complete, you will be taken to the improvement
              run page.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}


