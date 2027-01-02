import winston from "winston";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";
import type { TestInfo } from "@playwright/test";

const runId = new Date().toISOString().replace(/[:.]/g, "-");
let cleanedRunId: string | undefined;

function cleanPreviousLogs(logRoot: string) {
  const runFolderPattern = /^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/;
  const legacyLogPattern = /-w\d+-r\d+-[a-f0-9]{6}\.log$/i;

  for (const entry of fs.readdirSync(logRoot, { withFileTypes: true })) {
    const entryPath = path.join(logRoot, entry.name);

    if (entry.isDirectory() && runFolderPattern.test(entry.name)) {
      if (entry.name !== runId) {
        fs.rmSync(entryPath, { recursive: true, force: true });
      }
    } else if (entry.isFile() && legacyLogPattern.test(entry.name)) {
      fs.unlinkSync(entryPath);
    }
  }
}

export function createTestLogger(testInfo: TestInfo) {
  const logRoot = path.resolve(process.cwd(), "logs");
  if (cleanedRunId !== runId) {
    fs.mkdirSync(logRoot, { recursive: true });
    cleanPreviousLogs(logRoot);
    cleanedRunId = runId;
  }

  const logDir = path.join(logRoot, runId);

  fs.mkdirSync(logDir, { recursive: true });

  const safeName = [
    testInfo.title.replace(/[^a-zA-Z0-9-_]/g, "_").slice(0, 40),

    `w${testInfo.workerIndex}`,
    `r${testInfo.retry}`,
    randomUUID().slice(0, 6),
  ].join("-");

  const logFile = path.join(logDir, `${safeName}.log`);

  const logger = winston.createLogger({
    level: "info",

    format: winston.format.combine(
      winston.format.timestamp({
        format: "YYYY-MM-DD HH:mm:ss",
      }),
      winston.format.errors({ stack: true }),
      winston.format.printf(({ timestamp, level, message, stack }) => {
        return `[${timestamp}] [${level.toUpperCase()}] ${stack || message}`;
      }),
    ),

    transports: [
      new winston.transports.File({
        filename: logFile,
      }),
    ],
  });

  return { logger, logFile };
}
