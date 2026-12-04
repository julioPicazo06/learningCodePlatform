import '@testing-library/jest-dom/vitest';

// jsdom no implementa estas APIs
class RO { observe() {} unobserve() {} disconnect() {} }
(globalThis as unknown as { ResizeObserver: typeof RO }).ResizeObserver ??= RO;
HTMLCanvasElement.prototype.getContext = (() => null) as never;
window.scrollTo = (() => {}) as never;
Element.prototype.scrollIntoView = (() => {}) as never;
