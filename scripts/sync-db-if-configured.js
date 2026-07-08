const { spawnSync } = require("child_process");

if (!process.env.DATABASE_URL) {
  console.log("DATABASE_URL not set. Skipping prisma db push.");
  process.exit(0);
}

const result = spawnSync("npx", ["prisma", "db", "push"], {
  stdio: "inherit",
  shell: true
});

process.exit(result.status || 0);
