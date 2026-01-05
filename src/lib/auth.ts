import NextAuth from "next-auth";
import type { Adapter } from "next-auth/adapters";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";

import { prisma } from "@/lib/prisma";

function assertEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required`);
  }
  return value;
}

const isAdminEmail = (email?: string | null) => {
  if (!email || !process.env.ADMIN_EMAIL) {
    return false;
  }
  return email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();
};

async function ensureAdminRole(userId: string, email?: string | null) {
  if (!isAdminEmail(email)) {
    return;
  }
  await prisma.user.update({
    where: { id: userId },
    data: { role: "ADMIN" },
  });
}

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  adapter: PrismaAdapter(prisma) as Adapter,
  session: {
    strategy: "database",
  },
  providers: [
    GitHub({
      clientId: assertEnv("GITHUB_ID"),
      clientSecret: assertEnv("GITHUB_SECRET"),
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id;
        session.user.role = user.role;
        session.user.email = user.email;
        session.user.name = user.name;
        session.user.image = user.image;
      }
      return session;
    },
    async signIn({ user }) {
      if (!user.id) {
        throw new Error("User is missing an id");
      }
      await ensureAdminRole(user.id, user.email);
      return true;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.id) {
        throw new Error("User is missing an id");
      }
      await ensureAdminRole(user.id, user.email);
    },
  },
  trustHost: true,
  secret: assertEnv("NEXTAUTH_SECRET"),
});
