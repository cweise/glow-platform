import "dotenv/config"

import { auth } from "../lib/firebase-admin"

const removeAdminAccount = async () => {
  const email = process.env.EMAIL
  if (!email) {
    console.error("Please provide an email")
    process.exit(1)
  }
  const user = await auth.getUserByEmail(email)
  await auth.setCustomUserClaims(user.uid, { role: null })
}

removeAdminAccount()
