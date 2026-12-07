import NextAuth from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import { NextAuthOptions } from "next-auth"
import { prisma } from "../../../../lib/prisma"

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    }),
    CredentialsProvider({
      name: "Guest",
      credentials: {},
      async authorize() {
        // Ищем нашего тестового гостя в базе
        const user = await prisma.user.findUnique({
          where: { email: "guest@morent.com" },
        })
        
        if (user) {
          // Возвращаем данные, которые NextAuth запишет в токен
          return { id: user.id, name: user.name, email: user.email, image: user.image }
        }
        return null
      }
    })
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
              name: user.name || "Guest",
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