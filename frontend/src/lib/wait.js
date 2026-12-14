/** Promise that resolves after `ms` milliseconds (used by the scene animations). */
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
