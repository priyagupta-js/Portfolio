// The site lives at https://priyagupta-js.github.io/Portfolio/, so every file in
// public/ is served under /Portfolio. next/link adds that prefix automatically,
// but plain <img src> and <a href> to files do not. Wrap those paths with asset().
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function asset(path) {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
