import { toNextJsHandler } from "better-auth/next-js";
import { getReadyAuth, resetAuth } from "@/lib/auth";

async function handle(method: "GET" | "POST", req: Request) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const instance = await getReadyAuth();
      const handler = toNextJsHandler(instance)[method];
      const res = await handler(req);
      // If BetterAuth caught a closed Mongo topology internally and returned 500, retry once with a fresh client.
      if (res.status >= 500 && attempt === 0) {
        resetAuth();
        continue;
      }
      return res;
    } catch (err) {
      if (attempt === 0) {
        resetAuth();
        continue;
      }
      throw err;
    }
  }
  throw new Error("Auth handler failed");
}

export const GET = (req: Request) => handle("GET", req);
export const POST = (req: Request) => handle("POST", req);
