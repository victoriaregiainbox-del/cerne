import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      theme?: string;
    } & DefaultSession["user"];
  }

  interface User {
    sessionVersion?: number;
    theme?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    sessionVersion?: number;
    sessionVersionCheckedAt?: number;
    sessaoRevogada?: boolean;
    theme?: string;
  }
}
