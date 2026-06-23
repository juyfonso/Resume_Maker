import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const globalForPrisma = global as unknown as { prisma: PrismaClient | undefined };

export const prisma = (() => {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  // Database URL defaults to local SQLite file
  const databaseUrl = process.env.DATABASE_URL || "file:./dev.db";
  const relativePath = databaseUrl.replace("file:", "");
  const resolvedPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), relativePath);

  const adapter = new PrismaBetterSqlite3({ url: resolvedPath });
  const client = new PrismaClient({ adapter });

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
})();
