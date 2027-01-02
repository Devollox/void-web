import { makeEmailUid, makeInternalUid } from '@/lib/crypto'
import { admin } from '@/services/firebase-admin'
import { redis } from '@/services/redis'
import { UpstashRedisAdapter } from '@auth/upstash-redis-adapter'
import NextAuth from 'next-auth'
import DiscordProvider from 'next-auth/providers/discord'
import GitHub from 'next-auth/providers/github'
import Google from 'next-auth/providers/google'

const cookieDomain = process.env.AUTH_COOKIE_DOMAIN?.trim() || undefined

const secureCookies = process.env.AUTH_COOKIE_SECURE
	? process.env.AUTH_COOKIE_SECURE === 'true'
	: process.env.NODE_ENV === 'production'

const cookiePrefix = secureCookies ? '__Secure-' : ''
const sessionTokenName = `${cookiePrefix}authjs.session-token${cookieDomain ? '-shared' : ''}`

export const { handlers, auth, signIn, signOut } = NextAuth({
	trustHost: true,
	cookies: {
		sessionToken: {
			name: sessionTokenName,
			options: {
				httpOnly: true,
				sameSite: 'lax',
				path: '/',
				secure: secureCookies,
				...(cookieDomain ? { domain: cookieDomain } : {}),
			},
		},
	},
	adapter: UpstashRedisAdapter(redis),
	providers: [
		GitHub({
			clientId: process.env.GITHUB_ID!,
			clientSecret: process.env.GITHUB_SECRET!,
			authorization: {
				params: {
					scope: 'read:user user:email',
					prompt: 'select_account',
				},
			},
			allowDangerousEmailAccountLinking: true,
		}),
		Google({
			clientId: process.env.GOOGLE_ID!,
			clientSecret: process.env.GOOGLE_SECRET!,
			authorization: {
				params: {
					scope: 'openid email profile',
					prompt: 'select_account',
				},
			},
			allowDangerousEmailAccountLinking: true,
		}),
		DiscordProvider({
			clientId: process.env.DISCORD_CLIENT_ID!,
			clientSecret: process.env.DISCORD_CLIENT_SECRET!,
			issuer: 'https://discord.com',
			authorization: {
				params: {
					scope: 'identify email',
				},
			},
			allowDangerousEmailAccountLinking: true,
		}),
	],
	session: {
		strategy: 'jwt',
	},
	pages: {
		signIn: '/signin',
	},
	callbacks: {
		async redirect({ url, baseUrl }) {
			if (url.startsWith('/')) return url

			try {
				const parsed = new URL(url)

				if (parsed.origin === baseUrl) return url
			} catch {}

			return baseUrl
		},
		async jwt({ token, account, user, profile }) {
			if (account && (user || profile)) {
				token.accessToken = (account as any).access_token
				token.provider = account.provider

				if (account.provider === 'discord') {
					const discriminator = (profile as any)?.discriminator
					token.tag = discriminator && discriminator !== '0' ? discriminator : null
				}

				const email =
					(user as any)?.email ||
					(profile as any)?.email ||
					(token.email as string | undefined) ||
					null

				if (email) {
					const emailUid = makeEmailUid(email)

					const db = admin.database()
					const indexSnap = await db.ref(`email-index/${emailUid}`).get()

					if (indexSnap.exists()) {
						token.id = String(indexSnap.val())
					} else {
						token.id = emailUid
						await db.ref(`email-index/${emailUid}`).set(emailUid)
					}
				} else {
					let providerUserId = ''

					if (account.provider === 'github') {
						providerUserId = String((profile as any)?.id || user?.id || '')
					} else if (account.provider === 'google') {
						providerUserId = String((profile as any)?.sub || user?.id || '')
					} else if (account.provider === 'discord') {
						providerUserId = String((profile as any)?.id || user?.id || '')
					}

					token.id = providerUserId
						? makeInternalUid(account.provider, providerUserId.trim())
						: String(user?.id || token.sub || '')
				}
			}

			if (token.id) {
				try {
					token.firebaseToken = await admin.auth().createCustomToken(String(token.id))
				} catch {}
			}

			return token
		},
		async session({ session, token }) {
			session.accessToken = (token as any).accessToken
			;(session as any).firebaseToken = (token as any).firebaseToken
			;(session as any).provider = (token as any).provider

			if (session.user) {
				;(session.user as any).id = String(token.id || token.sub || '')
				;(session.user as any).provider = (session as any).provider
				;(session.user as any).tag = token.tag ?? null
			}

			return session
		},
	},
})

export const { GET, POST } = handlers
