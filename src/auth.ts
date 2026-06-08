import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } =
  NextAuth({
    session: {
      strategy: "jwt",
    },

    
    providers: [
      Credentials({
        credentials: {
          email: {},
          password: {},
        },

        async authorize(credentials) {
          if (!credentials?.email || !credentials?.password) {
            return null;
          }

          const user = await prisma.user.findUnique({
            where: {
              email: String(credentials.email),
            },
          });

          if (!user) {
            return null;
          }

          const valid = await bcrypt.compare(
            String(credentials.password),
            user.password
          );

          if (!valid) {
            return null;
          }

          return {
            id: user.id,
            email: user.email,
            role: user.role,
            firstName: user.firstName,
          };
        },
      }),
    ],

    callbacks: {
      async jwt({ token, user }) {
        if (user) {
          token.id = user.id;
          token.role = user.role;
        }

        return token;
      },

      async session({ session, token }) {
        session.user = {
          ...session.user,
          id: token.id as string,
          role: token.role as string,
        };

        return session;
      },
    },
    
  });