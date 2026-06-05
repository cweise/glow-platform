"use server"

import { cookies } from "next/headers"
import { auth } from "@/lib/firebase-admin"

export const login = async (idToken: string) => {
  const expiresIn = 60 * 60 * 24 * 14 * 1000 // 14 days
  const isDev = process.env.NODE_ENV === "development"
  const cookieStore = await cookies()

  try {
    const sessionCookie = await auth.createSessionCookie(idToken, {
      expiresIn,
    })
    const options = {
      maxAge: expiresIn,
      httpOnly: true,
      path: "/",
      secure: isDev ? false : true,
    }
    cookieStore.set("session", sessionCookie, options)
    return { ok: true }
  } catch (err) {
    console.error(err)
    return { ok: false, error: "Authentication failed" }
  }
}
