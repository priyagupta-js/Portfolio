import "@testing-library/jest-dom/vitest";

// jsdom (the fake browser used by tests) lacks a few browser APIs the page uses.
class IO { observe() {} unobserve() {} disconnect() {} }
globalThis.IntersectionObserver = IO;
window.matchMedia = window.matchMedia || ((query) => ({
  matches: false, media: query, addEventListener() {}, removeEventListener() {},
}));
Element.prototype.scrollIntoView = function () {};
Element.prototype.setPointerCapture = function () {};
