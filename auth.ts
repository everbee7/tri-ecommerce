import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import { clientAddress, rateLimit } from "@/lib/rate-limit";

const credentialsSchema = z.object({ email: z.email().transform((value) => value.toLowerCase()), password: z.string().min(1).max(128) });

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 14 },
  pages: { signIn: "/login" },
  providers: [Credentials({
    credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
    authorize: async (credentials, request) => {
      if (!rateLimit(`login:${clientAddress(request)}`, 8, 15 * 60_000).allowed) return null;
      const parsed = credentialsSchema.safeParse(credentials);
      if (!parsed.success || !process.env.MONGODB_URI) return null;
      await connectToDatabase();
      const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash").lean();
      if (!user || user.disabledAt || !user.emailVerifiedAt) return null;
      const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!valid) return null;
      return { id: String(user._id), name: String(user.name), email: String(user.email), role: user.role === "admin" ? "admin" : "customer", sessionVersion: Number(user.sessionVersion ?? 1) };
    },
  })],
  callbacks: {
    jwt({ token, user }) { if (user) { token.role = user.role; token.sessionVersion = user.sessionVersion; } return token; },
    session({ session, token }) { session.user.id = token.sub ?? ""; session.user.role = token.role === "admin" ? "admin" : "customer"; session.user.sessionVersion = Number(token.sessionVersion ?? 1); return session; },
  },
});
