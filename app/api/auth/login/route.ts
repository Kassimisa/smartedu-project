import { encrypt } from "@/lib/auth"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (email && password) {
      const user = { id: "1", email, name: email.split("@")[0] }
      const expires = new Date(Date.now() + 2 * 60 * 60 * 1000)
      const session = await encrypt({ user, expires })

      const cookieStore = await cookies()
      cookieStore.set("session", session, {
        expires,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      })

      return NextResponse.json({ success: true, user })
    }

    return NextResponse.json({ success: false, error: "Identifiants invalides" }, { status: 401 })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Erreur serveur" }, { status: 500 })
  }
}
