export const devTools = {
  get api() {
    return import("../services/api").then((m) => m.api);
  },
  get auth() {
    return import("../services/auth").then((m) => m.authService);
  },
  clearCache() {
    localStorage.clear();
    sessionStorage.clear();
    console.log("✅ All caches cleared");
  },
  getAuthState() {
    return import("../services/auth").then((m) => ({
      isAuthenticated: m.authService.isAuthenticated(),
      user: m.authService.getUser(),
      token: m.authService.getToken(),
    }));
  },
};

export function setupDevTools() {
  if (import.meta.env.DEV) {
    (window as any).devTools = devTools;
    console.log("🛠️ Dev tools available: window.devTools");
  }
}
