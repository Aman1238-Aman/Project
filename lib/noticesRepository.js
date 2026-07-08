import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "./prisma";
import { serializeNotice } from "./validation";

const dataDir = path.join(process.cwd(), ".data");
const dataFile = path.join(dataDir, "notices.json");

function canUseLocalStore() {
  return !process.env.DATABASE_URL && process.env.NODE_ENV !== "production";
}

function assertDatabaseConfigured() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required in production.");
  }
}

async function readLocalNotices() {
  try {
    const content = await readFile(dataFile, "utf8");
    return JSON.parse(content);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeLocalNotices(notices) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(notices, null, 2));
}

function sortNotices(notices) {
  return [...notices].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority === "Urgent" ? -1 : 1;
    return new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime();
  });
}

function serializeLocalNotice(notice) {
  return {
    ...notice,
    publishDate: new Date(notice.publishDate).toISOString(),
    createdAt: new Date(notice.createdAt).toISOString(),
    updatedAt: new Date(notice.updatedAt).toISOString()
  };
}

export async function listNotices() {
  if (canUseLocalStore()) {
    return sortNotices(await readLocalNotices()).map(serializeLocalNotice);
  }

  assertDatabaseConfigured();
  const notices = await prisma.notice.findMany({
    orderBy: [{ priority: "desc" }, { publishDate: "desc" }, { createdAt: "desc" }]
  });

  return notices.map(serializeNotice);
}

export async function getNotice(id) {
  if (canUseLocalStore()) {
    const notices = await readLocalNotices();
    const notice = notices.find((item) => item.id === id);
    return notice ? serializeLocalNotice(notice) : null;
  }

  assertDatabaseConfigured();
  const notice = await prisma.notice.findUnique({ where: { id } });
  return notice ? serializeNotice(notice) : null;
}

export async function createNotice(data) {
  if (canUseLocalStore()) {
    const notices = await readLocalNotices();
    const now = new Date().toISOString();
    const notice = {
      ...data,
      id: notices.length ? Math.max(...notices.map((item) => item.id)) + 1 : 1,
      publishDate: data.publishDate.toISOString(),
      createdAt: now,
      updatedAt: now
    };

    await writeLocalNotices([...notices, notice]);
    return serializeLocalNotice(notice);
  }

  assertDatabaseConfigured();
  const notice = await prisma.notice.create({ data });
  return serializeNotice(notice);
}

export async function updateNotice(id, data) {
  if (canUseLocalStore()) {
    const notices = await readLocalNotices();
    const index = notices.findIndex((item) => item.id === id);

    if (index === -1) return null;

    const notice = {
      ...notices[index],
      ...data,
      publishDate: data.publishDate.toISOString(),
      updatedAt: new Date().toISOString()
    };

    notices[index] = notice;
    await writeLocalNotices(notices);
    return serializeLocalNotice(notice);
  }

  assertDatabaseConfigured();
  const notice = await prisma.notice.update({ where: { id }, data });
  return serializeNotice(notice);
}

export async function deleteNotice(id) {
  if (canUseLocalStore()) {
    const notices = await readLocalNotices();
    const nextNotices = notices.filter((item) => item.id !== id);

    if (nextNotices.length === notices.length) return false;

    await writeLocalNotices(nextNotices);
    return true;
  }

  assertDatabaseConfigured();
  await prisma.notice.delete({ where: { id } });
  return true;
}
