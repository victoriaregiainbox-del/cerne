import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";

import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation/auth";
import { verifyPassword } from "@/lib/auth/password";
import { authConfig } from "@/lib/auth/auth.config";

const REVALIDACAO_SESSAO_MS = 5 * 60 * 1000;

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.sessionVersion = (user as { sessionVersion?: number }).sessionVersion ?? 0;
        token.theme = (user as { theme?: string }).theme ?? "SISTEMA";
        token.sessionVersionCheckedAt = Date.now();
        return token;
      }

      // "Sair de todos os dispositivos" incrementa sessionVersion no banco.
      // Aqui revalidamos periodicamente (não a cada requisição) se o token
      // ainda corresponde à versão atual do usuário.
      const ultimaChecagem = (token.sessionVersionCheckedAt as number) ?? 0;
      const precisaRevalidar =
        trigger === "update" || Date.now() - ultimaChecagem > REVALIDACAO_SESSAO_MS;

      if (precisaRevalidar && token.id) {
        const usuarioAtual = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { sessionVersion: true, theme: true },
        });

        if (!usuarioAtual || usuarioAtual.sessionVersion !== token.sessionVersion) {
          token.sessaoRevogada = true;
        } else {
          token.theme = usuarioAtual.theme;
        }
        token.sessionVersionCheckedAt = Date.now();
      }

      return token;
    },
    async session({ session, token }) {
      if (token.sessaoRevogada) {
        throw new Error("SessaoRevogada");
      }
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.theme = (token.theme as string) ?? "SISTEMA";
      }
      return session;
    },
  },
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "E-mail e senha",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;

        const isValid = await verifyPassword(password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          sessionVersion: user.sessionVersion,
          theme: user.theme,
        };
      },
    }),
  ],
});
