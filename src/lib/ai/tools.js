import { z } from "zod";
import { memoryStore } from "@/lib/file/storage";
import { tool } from "ai";

export const tools = {
  get_page: tool({
    description: "Get the raw text of a page from the currently uploaded pleading.",
    inputSchema: z.object({
      page_number: z
        .number()
        .int()
        .positive()
        .describe("1-based page number to read from the original pleading."),
    }),
    execute: async ({ page_number }) => {
      const text = memoryStore.original[page_number] ?? "";
      console.log("[AI tools] get_page called", {
        page_number,
        hasText: Boolean(text),
        totalPages: memoryStore.totalPages,
      });
      return { text };
    },
  }),
  write_page: tool({
    description:
      "Write the fully improved version of a single page in the pleading. Overwrites any previous improved version of that page.",
      inputSchema: z.object({
      page_number: z
        .number()
        .int()
        .positive()
        .describe("1-based page number to write to the improved pleading store."),
      text: z
        .string()
        .min(1)
        .describe(
          "The complete improved text for this page. Must preserve all protected content verbatim while improving clarity, structure, and style."
        ),
    }),
    execute: async ({ page_number, text }) => {
      console.log("[AI tools] write_page called");
      memoryStore.improved[page_number] = text;
      console.log("[AI tools] write_page called", {
        page_number,
        textLength: text.length,
        improvedCount: Object.keys(memoryStore.improved).length,
      });
      return { status: "ok" };
    }
  }),
};


