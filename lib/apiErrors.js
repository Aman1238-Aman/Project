export function getApiError(error) {
  if (error.message === "DATABASE_URL is required in production.") {
    return {
      status: 503,
      message:
        "Database is not configured. Add DATABASE_URL in Vercel Environment Variables and redeploy."
    };
  }

  if (error.code === "P1001") {
    return {
      status: 503,
      message:
        "Database server could not be reached. Check your hosted database URL and network access."
    };
  }

  if (error.code === "P1012" || error.code === "P1013") {
    return {
      status: 503,
      message:
        "Database URL is invalid. Copy the full hosted database connection string into DATABASE_URL."
    };
  }

  if (error.code === "P2021") {
    return {
      status: 503,
      message:
        "Database table is missing. Redeploy after setting DATABASE_URL so Prisma can sync the schema."
    };
  }

  return {
    status: 500,
    message: "Server error while saving notice. Check Vercel Function Logs."
  };
}
