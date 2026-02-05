import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express from "express";
import { exec, spawn } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { z } from "zod";
import crypto from "crypto";

const execAsync = promisify(exec);

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
const PORT = parseInt(process.env.MCP_PORT || "3899", 10);
const AUTH_TOKEN = process.env.MCP_AUTH_TOKEN;
const MAX_OUTPUT = parseInt(process.env.MCP_MAX_OUTPUT || "100000", 10);
const CMD_TIMEOUT = parseInt(process.env.MCP_CMD_TIMEOUT || "60000", 10);
const HOME = os.homedir();

if (!AUTH_TOKEN) {
  console.error("Error: MCP_AUTH_TOKEN environment variable is required.");
  console.error("Generate one with: openssl rand -hex 32");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// MCP Server
// ---------------------------------------------------------------------------
const server = new McpServer({
  name: "ec2-bridge",
  version: "1.0.0",
});

// ---- Tool: execute_command ------------------------------------------------
server.tool(
  "execute_command",
  "Execute a shell command on the EC2 instance and return its output",
  {
    command: z.string().describe("The shell command to execute"),
    cwd: z
      .string()
      .optional()
      .describe("Working directory (defaults to home)"),
    timeout: z
      .number()
      .optional()
      .describe(`Timeout in milliseconds (default ${CMD_TIMEOUT})`),
  },
  async ({ command, cwd, timeout }) => {
    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: timeout || CMD_TIMEOUT,
        cwd: cwd || HOME,
        maxBuffer: MAX_OUTPUT,
        shell: "/bin/bash",
      });
      const parts = [];
      if (stdout) parts.push(stdout);
      if (stderr) parts.push(`STDERR:\n${stderr}`);
      return {
        content: [{ type: "text", text: parts.join("\n") || "(no output)" }],
      };
    } catch (error) {
      const msg = [
        `Exit code: ${error.code ?? "unknown"}`,
        error.stdout || "",
        error.stderr ? `STDERR:\n${error.stderr}` : "",
        error.killed ? "(process killed — timeout reached)" : "",
      ]
        .filter(Boolean)
        .join("\n");
      return { content: [{ type: "text", text: msg }], isError: true };
    }
  }
);

// ---- Tool: read_file ------------------------------------------------------
server.tool(
  "read_file",
  "Read the contents of a file on the EC2 instance",
  {
    file_path: z.string().describe("Absolute or home-relative file path"),
    offset: z
      .number()
      .optional()
      .describe("Line number to start reading from (1-indexed)"),
    limit: z.number().optional().describe("Maximum number of lines to return"),
  },
  async ({ file_path, offset, limit }) => {
    try {
      const resolved = file_path.startsWith("~")
        ? path.join(HOME, file_path.slice(1))
        : path.resolve(file_path);
      let content = await fs.readFile(resolved, "utf-8");

      if (offset || limit) {
        const lines = content.split("\n");
        const start = (offset || 1) - 1;
        const end = limit ? start + limit : lines.length;
        content = lines.slice(start, end).join("\n");
      }

      if (content.length > MAX_OUTPUT) {
        content = content.slice(0, MAX_OUTPUT) + "\n...(truncated)";
      }

      return { content: [{ type: "text", text: content }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// ---- Tool: write_file -----------------------------------------------------
server.tool(
  "write_file",
  "Write content to a file on the EC2 instance (creates parent dirs as needed)",
  {
    file_path: z.string().describe("Absolute or home-relative file path"),
    content: z.string().describe("Content to write"),
  },
  async ({ file_path, content }) => {
    try {
      const resolved = file_path.startsWith("~")
        ? path.join(HOME, file_path.slice(1))
        : path.resolve(file_path);
      await fs.mkdir(path.dirname(resolved), { recursive: true });
      await fs.writeFile(resolved, content, "utf-8");
      return {
        content: [{ type: "text", text: `Written ${content.length} bytes to ${resolved}` }],
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// ---- Tool: list_directory -------------------------------------------------
server.tool(
  "list_directory",
  "List files and directories at a given path on the EC2 instance",
  {
    dir_path: z
      .string()
      .optional()
      .describe("Directory path (defaults to home)"),
    show_hidden: z
      .boolean()
      .optional()
      .describe("Include hidden (dot) files (default false)"),
  },
  async ({ dir_path, show_hidden }) => {
    try {
      const resolved = dir_path
        ? dir_path.startsWith("~")
          ? path.join(HOME, dir_path.slice(1))
          : path.resolve(dir_path)
        : HOME;

      const entries = await fs.readdir(resolved, { withFileTypes: true });
      const lines = entries
        .filter((e) => show_hidden || !e.name.startsWith("."))
        .map((e) => {
          const suffix = e.isDirectory() ? "/" : e.isSymbolicLink() ? "@" : "";
          return `${e.name}${suffix}`;
        })
        .sort();

      return {
        content: [
          { type: "text", text: `${resolved}\n${"─".repeat(40)}\n${lines.join("\n") || "(empty)"}` },
        ],
      };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// ---- Tool: search_files ---------------------------------------------------
server.tool(
  "search_files",
  "Search file contents using grep/ripgrep on the EC2 instance",
  {
    pattern: z.string().describe("Regex pattern to search for"),
    dir_path: z
      .string()
      .optional()
      .describe("Directory to search in (defaults to home)"),
    glob: z
      .string()
      .optional()
      .describe("File glob filter (e.g. '*.js', '*.py')"),
    case_insensitive: z
      .boolean()
      .optional()
      .describe("Case-insensitive search (default false)"),
  },
  async ({ pattern, dir_path, glob: fileGlob, case_insensitive }) => {
    const searchDir = dir_path
      ? dir_path.startsWith("~")
        ? path.join(HOME, dir_path.slice(1))
        : path.resolve(dir_path)
      : HOME;

    // Prefer ripgrep if available, fall back to grep
    const args = [];
    let cmd;
    try {
      await execAsync("which rg");
      cmd = "rg";
      args.push("--max-count=200", "-n");
      if (case_insensitive) args.push("-i");
      if (fileGlob) args.push("--glob", fileGlob);
      args.push(pattern, searchDir);
    } catch {
      cmd = "grep";
      args.push("-rn", "--max-count=200");
      if (case_insensitive) args.push("-i");
      if (fileGlob) args.push("--include", fileGlob);
      args.push(pattern, searchDir);
    }

    try {
      const { stdout, stderr } = await execAsync(`${cmd} ${args.map((a) => `'${a}'`).join(" ")}`, {
        timeout: CMD_TIMEOUT,
        maxBuffer: MAX_OUTPUT,
      });
      return { content: [{ type: "text", text: stdout || "(no matches)" }] };
    } catch (error) {
      if (error.code === 1) {
        return { content: [{ type: "text", text: "(no matches)" }] };
      }
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// ---- Tool: system_info ----------------------------------------------------
server.tool(
  "system_info",
  "Get system information about the EC2 instance (memory, disk, uptime, etc.)",
  {},
  async () => {
    try {
      const [uptime, memRaw, diskRaw, unameRaw] = await Promise.all([
        execAsync("uptime -p").then((r) => r.stdout.trim()),
        execAsync("free -h").then((r) => r.stdout.trim()),
        execAsync("df -h /").then((r) => r.stdout.trim()),
        execAsync("uname -a").then((r) => r.stdout.trim()),
      ]);
      const info = [
        `Hostname: ${os.hostname()}`,
        `Kernel:   ${unameRaw}`,
        `Uptime:   ${uptime}`,
        `CPUs:     ${os.cpus().length}`,
        "",
        memRaw,
        "",
        diskRaw,
      ].join("\n");
      return { content: [{ type: "text", text: info }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// ---- Tool: file_info ------------------------------------------------------
server.tool(
  "file_info",
  "Get metadata about a file (size, permissions, modified date)",
  {
    file_path: z.string().describe("Absolute or home-relative file path"),
  },
  async ({ file_path }) => {
    try {
      const resolved = file_path.startsWith("~")
        ? path.join(HOME, file_path.slice(1))
        : path.resolve(file_path);
      const stat = await fs.stat(resolved);
      const info = [
        `Path:     ${resolved}`,
        `Type:     ${stat.isDirectory() ? "directory" : stat.isFile() ? "file" : "other"}`,
        `Size:     ${stat.size} bytes`,
        `Modified: ${stat.mtime.toISOString()}`,
        `Created:  ${stat.birthtime.toISOString()}`,
        `Mode:     ${stat.mode.toString(8)}`,
      ].join("\n");
      return { content: [{ type: "text", text: info }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  }
);

// ---------------------------------------------------------------------------
// Express HTTP Server (SSE transport)
// ---------------------------------------------------------------------------
const app = express();
app.use(express.json());

// Auth middleware
function authenticate(req, res, next) {
  const token =
    req.headers.authorization?.replace(/^Bearer\s+/i, "") ||
    req.query.token;
  if (token !== AUTH_TOKEN) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// Session tracking
const sessions = new Map();

// Health check (no auth required)
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    server: "ec2-bridge",
    version: "1.0.0",
    sessions: sessions.size,
    uptime: process.uptime(),
  });
});

// SSE endpoint — Claude Code connects here
app.get("/sse", authenticate, async (req, res) => {
  console.log(`[${new Date().toISOString()}] New SSE connection from ${req.ip}`);
  const transport = new SSEServerTransport("/messages", res);
  sessions.set(transport.sessionId, transport);

  res.on("close", () => {
    console.log(`[${new Date().toISOString()}] SSE connection closed (session ${transport.sessionId})`);
    sessions.delete(transport.sessionId);
  });

  await server.connect(transport);
});

// Message endpoint — receives tool calls from Claude Code
app.post("/messages", authenticate, async (req, res) => {
  const sessionId = req.query.sessionId;
  const transport = sessions.get(sessionId);
  if (!transport) {
    return res.status(404).json({ error: "Session not found" });
  }
  await transport.handlePostMessage(req, res);
});

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------
app.listen(PORT, "0.0.0.0", () => {
  console.log(`
╔══════════════════════════════════════════════╗
║         MCP EC2 Bridge — Running             ║
╠══════════════════════════════════════════════╣
║  Port:    ${String(PORT).padEnd(34)}║
║  Health:  http://0.0.0.0:${PORT}/health${" ".repeat(Math.max(0, 14 - String(PORT).length))}║
║  SSE:     http://0.0.0.0:${PORT}/sse${" ".repeat(Math.max(0, 17 - String(PORT).length))}║
╚══════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    console.log(`\nReceived ${signal}, shutting down...`);
    process.exit(0);
  });
}
