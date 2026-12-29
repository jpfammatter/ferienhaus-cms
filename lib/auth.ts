import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "./prisma"
import { clientIp, rateLimit } from "./rateLimit"

const DUMMY_HASH = bcrypt.hashSync("dummy", 12)

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Benutzername", type: "text" },
        password: { label: "Passwort", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.username || !credentials?.password) return null

        const ip = clientIp(req.headers?.["x-forwarded-for"])
        if (!rateLimit(`login:${ip}`, 10, 15 * 60_000)) return null

        const user = await prisma.user.findUnique({
          where: { username: credentials.username },
        })

        // Auch ohne Treffer vergleichen, damit die Antwortzeit keine Benutzernamen verrät
        const passwordMatch = await bcrypt.compare(credentials.password, user?.password ?? DUMMY_HASH)
        if (!user || !passwordMatch) return null

        return { id: user.id, name: user.username }
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/admin/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id
      return token
    },
    async session({ session, token }) {
      if (token && session.user) session.user.id = token.id as string
      return session
    },
  },
}
