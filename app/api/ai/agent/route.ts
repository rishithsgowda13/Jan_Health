import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import path from "path";
import fs from "fs";

/**
 * Next.js API Route connecting frontend UI directly to the Python AI Agent
 * Backend: ai_agent.py (Google GenAI SDK gemini-2.5-flash)
 */

function getPythonCandidates(): string[] {
  const candidates: string[] = [];
  if (process.env.PYTHON_PATH) {
    candidates.push(process.env.PYTHON_PATH);
  }
  candidates.push("python");
  candidates.push("py");

  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const winAppsPython = path.join(localAppData, "Microsoft", "WindowsApps", "python.exe");
    if (fs.existsSync(winAppsPython)) {
      candidates.push(winAppsPython);
    }
  }

  // Common user Python locations on Windows
  const userProfile = process.env.USERPROFILE;
  if (userProfile) {
    const pyPrograms = path.join(userProfile, "AppData", "Local", "Programs", "Python");
    if (fs.existsSync(pyPrograms)) {
      try {
        const dirs = fs.readdirSync(pyPrograms);
        for (const dir of dirs) {
          const pyPath = path.join(pyPrograms, dir, "python.exe");
          if (fs.existsSync(pyPath)) {
            candidates.push(pyPath);
          }
        }
      } catch {
        // ignore
      }
    }
  }

  return candidates;
}

async function runPythonProcess(cmd: string, scriptPath: string, inputData: string): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";

    try {
      const pythonProcess = spawn(cmd, [scriptPath], {
        env: {
          ...process.env,
          PYTHONIOENCODING: "utf-8",
        },
        shell: false,
      });

      pythonProcess.stdin.write(inputData);
      pythonProcess.stdin.end();

      pythonProcess.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      pythonProcess.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      pythonProcess.on("close", (code) => {
        resolve({ stdout, stderr, exitCode: code ?? 0 });
      });

      pythonProcess.on("error", (err) => {
        stderr += err.message;
        resolve({ stdout, stderr, exitCode: -1 });
      });
    } catch (err: any) {
      resolve({ stdout: "", stderr: err?.message || "Spawn failed", exitCode: -1 });
    }
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body;

    if (!action) {
      return NextResponse.json({ error: "Missing required 'action' parameter." }, { status: 400 });
    }

    const scriptPath = path.resolve(process.cwd(), "ai_agent.py");

    const inputData = JSON.stringify({
      action,
      payload: payload || {},
      ...payload,
    });

    const candidates = getPythonCandidates();
    let bestResult: { stdout: string; stderr: string; exitCode: number } | null = null;

    for (const cmd of candidates) {
      const result = await runPythonProcess(cmd, scriptPath, inputData);
      if (result.stdout.trim()) {
        bestResult = result;
        break;
      }
      bestResult = result;
    }

    if (!bestResult || (!bestResult.stdout.trim() && bestResult.exitCode !== 0)) {
      return NextResponse.json(
        {
          error: "Python execution failed",
          details: bestResult?.stderr || "No python interpreter could be executed",
        },
        { status: 500 }
      );
    }

    try {
      const parsed = JSON.parse(bestResult.stdout.trim());
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json({ raw_output: bestResult.stdout, stderr: bestResult.stderr });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: "Internal Server Error", message: error?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
