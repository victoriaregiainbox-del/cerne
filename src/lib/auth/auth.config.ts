import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";

// Configuração compatível com o runtime Edge (usada pelo middleware).
// Não pode importar Prisma/bcrypt aqui — ambos exigem Node.js.
export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/entrar",
    error: "/entrar",
    verifyRequest: "/verificar-email",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: {
        params: {
          scope: "openid email profile",
          prompt: "consent",
          access_type: "offline",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
