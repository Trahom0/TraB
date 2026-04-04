const requiredEnvVars = ["VITE_API_BASE_URL"] as const;

export function validateEnv() {
  const missing: string[] = [];

  requiredEnvVars.forEach((envVar) => {
    if (!import.meta.env[envVar]) {
      missing.push(envVar);
    }
  });

  if (missing.length > 0) {
    console.error("❌ Missing required environment variables:", missing);
    if (import.meta.env.PROD) {
      throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
  } else if (import.meta.env.DEV) {
    console.log("✅ Environment variables validated");
  }
}
