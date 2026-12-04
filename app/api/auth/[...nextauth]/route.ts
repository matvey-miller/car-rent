import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import { NextAuthOptions } from "next-auth"
import { prisma } from "../../../../lib/prisma"

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false
      try {
        const existing = await prisma.user.findUnique({
          where: { email: user.email },
        })

        if (!existing) {
          await prisma.user.create({
            data: {
              name: user.name || "",
              email: user.email,
              image: user.image || null,
              phone: "",
              address: "",
              favorites: [],
              recentCars: [],
              marketingOptIn: false,
            },
          })
        }
        return true
      } catch {
        return "/login?error=DatabaseError"
      }
    },
    jwt: async ({ token, user }) => {
      if (user?.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
        })
        if (dbUser) {
          token.dbId = dbUser.id
        }
      }
      return token
    },
    session: async ({ session, token }) => {
      if (token?.dbId) {
        ;(session.user as any).id = token.dbId
      }
      return session
    },
  },
}

const handler = NextAuth(authOptions)
export { handler as GET, handler as POST }
