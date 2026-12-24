import "server-only";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient, ObjectId } from "mongodb";

const globalForMongo = globalThis as unknown as { mongo?: MongoClient };
const client = (globalForMongo.mongo ??= new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017"));
const db = client.db(process.env.DB_NAME || "caterpro");
const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");
const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,128}$/;

export const auth = betterAuth({
  baseURL,
  database: mongodbAdapter(db),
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
