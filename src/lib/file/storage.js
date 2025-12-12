export const memoryStore = {
  original: {},
  improved: {},
  totalPages: 0,
};

export function setOriginalPages(pages) {
  memoryStore.original = {};
  memoryStore.improved = {};

  pages.forEach((text, index) => {
    const pageNumber = index + 1;
    memoryStore.original[pageNumber] = text;
  });

  memoryStore.totalPages = pages.length;
}

export function getOriginalPages() {
  return Object.keys(memoryStore.original)
    .map((key) => Number(key))
    .sort((a, b) => a - b)
    .map((pageNumber) => memoryStore.original[pageNumber]);
}

export function getImprovedPages() {
  return Object.keys(memoryStore.improved)
    .map((key) => Number(key))
    .sort((a, b) => a - b)
    .map((pageNumber) => memoryStore.improved[pageNumber]);
}


