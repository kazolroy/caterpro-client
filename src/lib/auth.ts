import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient, ObjectId } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.DB_NAME || "caterpro";
const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/;

function createAuth(client: MongoClient) {
  const db = client.db(dbName);
  return betterAuth({
    baseURL,
    database: mongodbAdapter(db, { client }),
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    socialProviders: process.env.GOOGLE_CLIENT_ID
      ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } }
      : {},
    user: {
      additionalFields: {
        // input:false — nobody can give themselves a role at sign-up or through an update.
        role: { type: "string", defaultValue: "customer", input: false },
        status: { type: "string", defaultValue: "active", input: false },
        phone: { type: "string", required: false },
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === "/sign-up/email" && !strong.test(ctx.body?.password ?? ""))
          throw new APIError("BAD_REQUEST", { message: "Use 8+ characters with upper case, lower case and a number" });
      }),
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const user = await db.collection("user").findOne({ _id: new ObjectId(session.userId) });
            if (user?.status === "inactive") throw new APIError("FORBIDDEN", { message: "Your account has been deactivated" });
          },
        },
      },
    },
    plugins: [
      jwt({ jwt: { issuer: baseURL, audience: baseURL, expirationTime: "15m", definePayload: ({ user }) => ({ role: user.role }) } }),
      nextCookies(), // must stay last
    ],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;
const g = globalThis as unknown as { mongo?: MongoClient; mongoConnect?: Promise<MongoClient>; auth?: AuthInstance };

function isClosed(c?: MongoClient) {
  const t = (c as unknown as { topology?: { isClosed?: () => boolean; s?: { state?: string } } })?.topology;
  return !!t && (t.isClosed?.() === true || t.s?.state === "closed");
}

export function resetAuth() {
  g.mongo = undefined;
  g.mongoConnect = undefined;
  g.auth = undefined;
}

export function getAuth(): AuthInstance {
  if (!g.mongo || isClosed(g.mongo)) {
    g.mongo = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    });
    g.mongoConnect = g.mongo.connect().catch((err) => {
      resetAuth();
      throw err;
    });
    g.auth = createAuth(g.mongo);
  }
  return g.auth!;
}

export async function getReadyAuth(): Promise<AuthInstance> {
  const instance = getAuth();
  if (g.mongoConnect) await g.mongoConnect;
  return instance;
}

export const auth = getAuth();
