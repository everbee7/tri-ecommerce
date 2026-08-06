import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] & { id: string; role: "customer" | "admin"; sessionVersion: number };
  }
  interface User { role: "customer" | "admin"; sessionVersion: number; }
}

declare module "next-auth/jwt" {
  interface JWT { role?: "customer" | "admin"; sessionVersion?: number; }
}

