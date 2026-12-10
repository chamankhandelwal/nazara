import type { NextAuthConfig } from "next-auth";
import type { UserRole, UserStatus } from "@/models/User";

/**
 * Edge-compatible Auth.js configuration shared with middleware.ts.
 * Must NOT import Mongoose, bcryptjs, or Node-only APIs.
 */
export const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.status = user.status;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.role = (token.role as UserRole) ?? "user";
        session.user.status = (token.status as UserStatus) ?? "active";
      }
      return session;
    },
  },
};
