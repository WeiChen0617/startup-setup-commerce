import { execFileSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { TEST_DATABASE_URL } from "./e2e-database";

const backendRoot = process.cwd();
const prismaDir = join(backendRoot, "prisma");
const migrationsDir = join(prismaDir, "migrations");
const binExtension = process.platform === "win32" ? ".cmd" : "";
const prismaBin = join(backendRoot, "node_modules", ".bin", `prisma${binExtension}`);
const tsxBin = join(backendRoot, "node_modules", ".bin", `tsx${binExtension}`);

const inheritedEnvKeys = [
  "PATH",
  "HOME",
  "USER",
  "TMPDIR",
  "TEMP",
  "TMP",
  "SHELL",
  "SystemRoot",
  "COMSPEC",
  "PATHEXT",
];
const commandEnv = Object.fromEntries(
  inheritedEnvKeys.flatMap((key) => {
    const value = process.env[key];
    return value === undefined ? [] : [[key, value]];
  }),
);

const prismaEnv = {
  ...commandEnv,
  DATABASE_URL: TEST_DATABASE_URL,
};

export default async function globalSetup() {
  process.env.DATABASE_URL = TEST_DATABASE_URL;

  for (const fileName of ["test.db", "test.db-journal", "test.db-wal", "test.db-shm"]) {
    rmSync(join(prismaDir, fileName), { force: true });
  }

  execFileSync(prismaBin, ["generate", "--schema", "prisma/schema.prisma"], {
    cwd: backendRoot,
    env: prismaEnv,
    stdio: "inherit",
  });

  const migrationNames = readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  if (migrationNames.length === 0) {
    throw new Error("No Prisma migrations found for e2e test database setup.");
  }

  for (const migrationName of migrationNames) {
    execFileSync(
      prismaBin,
      [
        "db",
        "execute",
        "--schema",
        "prisma/schema.prisma",
        "--file",
        join(migrationsDir, migrationName, "migration.sql"),
      ],
      {
        cwd: backendRoot,
        env: prismaEnv,
        stdio: "inherit",
      },
    );
  }

  execFileSync(tsxBin, ["prisma/seed.ts"], {
    cwd: backendRoot,
    env: prismaEnv,
    stdio: "inherit",
  });
}
