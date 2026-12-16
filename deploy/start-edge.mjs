// Preload for the standalone server. Keep Next on loopback and expose the
// public listener only after the application can handle dynamic requests.
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const externalPort = process.env.PORT || "3000";
const internalPort = process.env.NEXT_INTERNAL_PORT || "3100";
if (internalPort === externalPort) throw new Error("Next and the public listener need distinct ports");

process.env.PORT = internalPort;
process.env.HOSTNAME = "127.0.0.1";

async function startEdge() {
  for (let attempt = 0; attempt < 150; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${internalPort}/`, {
        signal: AbortSignal.timeout(2000),
      });
      await response.body?.cancel();
      if (response.ok) {
        const edge = spawn("caddy", ["run", "--config", "deploy/Caddyfile"], {
          env: { ...process.env, PORT: externalPort },
          stdio: "inherit",
        });
        process.once("exit", () => edge.kill("SIGTERM"));
        edge.once("exit", () => process.exit(1));
        return;
      }
    } catch {
      // Next is still starting.
    }
    await sleep(200);
  }
  throw new Error("Next failed to become ready");
}

void startEdge();
