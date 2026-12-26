import GitHubProvider from "next-auth/providers/github";
import User from "@/app/models/user";
import connectDb from "@/lib/connectDb";

export const authOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account.provider === "github") {
        try {
          await connectDb();
          const email = user.email || `${profile.login}@users.noreply.github.com`;
          const currentUser = await User.findOne({ email });
          if (!currentUser) {
            await User.create({ email, username: profile.login, name: user.name });
          }
          return true;
        } catch (err) {
          console.error("signIn failed:", err);
          return false;
        }
      }
      return true;
    },

    async jwt({ token, user, profile }) {
      if (profile) {
        token.dbEmail = user.email || `${profile.login}@users.noreply.github.com`;
      }
      return token;
    },

    async session({ session, token }) {
      if (token.dbEmail) {
        await connectDb();
        const dbUser = await User.findOne({ email: token.dbEmail });
        if (dbUser) session.user.username = dbUser.username;
      }
      return session;
    },
  },
};