/**
 * In a browser, its own storage. SQLite also works on web, but only with special server headers that
 * simple hosts such as GitHub Pages cannot send.
 */
export const storage = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null; // Blocked in some private windows. The app then forgets everything when it closes.
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
};
