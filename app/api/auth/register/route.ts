import { encrypt } from "@/lib/auth"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, name } = body

    if (email && password) {
      const user = { id: Math.random().toString(36).substr(2, 9), email, name: name || email.split("@")[0] }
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

    return NextResponse.json({ success: false, error: "Données invalides" }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Erreur serveur" }, { status: 500 })
  }
}
