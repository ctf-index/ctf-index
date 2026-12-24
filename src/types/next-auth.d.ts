import type { DefaultSession } from "next-auth";

// Adds the custom fields this app puts on the session/JWT (see options.ts) to NextAuth's types.
declare module "next-auth" {
  interface Session {
    user: {
      id?: string;
      username?: string;
      canInvite?: boolean;
    } & DefaultSession["user"];
  }

  interface User {
    id?: string;
    username?: string;
    canInvite?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    username?: string;
    canInvite?: boolean;
  }
}
