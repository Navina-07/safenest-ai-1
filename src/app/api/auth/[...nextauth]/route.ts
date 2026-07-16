import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { db, users } from '@/db';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Demo credentials bypass
        if (
          credentials.email === 'demo@finguard.ai' &&
          credentials.password === 'hackathon2026'
        ) {
          // Ensure demo user exists in DB
          try {
            const demoUser = await db.query.users.findFirst({
              where: eq(users.email, 'demo@finguard.ai'),
            });
            if (!demoUser) {
              await db.insert(users).values({
                id: 'demo-user-id',
                email: 'demo@finguard.ai',
                password: 'mock_hashed_password',
              });
            }
          } catch (e) {
            console.error('Failed to seed demo user, proceeding with mock auth', e);
          }

          return {
            id: 'demo-user-id',
            name: 'Demo FinGuard User',
            email: 'demo@finguard.ai',
          };
        }

        // Standard auth logic
        try {
          let user = await db.query.users.findFirst({
            where: eq(users.email, credentials.email),
          });

          // Auto-register user if they do not exist
          if (!user) {
            const newUserId = randomUUID();
            await db.insert(users).values({
              id: newUserId,
              email: credentials.email,
              password: credentials.password,
            });
            
            user = {
              id: newUserId,
              email: credentials.email,
              password: credentials.password,
            };
          }

          // Check password (simple text comparison for prototype/hackathon database demo)
          if (user && user.password === credentials.password) {
            return {
              id: user.id,
              name: user.email.split('@')[0],
              email: user.email,
            };
          }
        } catch (e) {
          console.error('Database auth error', e);
        }

        return null;
      },
    }),
  ],
  session: {
    strategy: 'jwt' as const,
  },
  callbacks: {
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (token && session.user) {
        session.user.id = token.id;
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
