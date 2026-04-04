/**
 * Backend Integration Test Utility
 * Run this in the browser console to quickly verify backend endpoints.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api";

export const backendTests = {
  async testHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      console.log("✅ Health Check:", response.ok ? "PASS" : "FAIL");
      return response.ok;
    } catch (error) {
      console.error("❌ Health Check: FAIL", error);
      return false;
    }
  },

  async testLogin(email: string, password: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json().catch(() => ({}));
      console.log("✅ Login Test:", response.ok ? "PASS" : "FAIL", data);
      return { success: response.ok, data };
    } catch (error) {
      console.error("❌ Login Test: FAIL", error);
      return { success: false, error };
    }
  },

  async testGuardians(token: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/guardians`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      console.log("✅ Guardians Test:", response.ok ? "PASS" : "FAIL", data);
      return { success: response.ok, data };
    } catch (error) {
      console.error("❌ Guardians Test: FAIL", error);
      return { success: false, error };
    }
  },

  async runAll(email: string, password: string) {
    console.log("🧪 Running Backend Integration Tests...\n");

    const healthResult = await this.testHealth();
    const loginResult = await this.testLogin(email, password);

    if (loginResult.success && (loginResult.data as any)?.token) {
      await this.testGuardians((loginResult.data as any).token);
    }

    console.log("\n✅ Tests Complete", { healthResult, loginResult });
  },
};

declare global {
  interface Window {
    backendTests?: typeof backendTests;
  }
}

if (import.meta.env.DEV) {
  (window as any).backendTests = backendTests;
  console.log('🧪 Backend tests available: window.backendTests.runAll("email", "password")');
}
