import "dotenv/config"

import { auth } from "../lib/firebase-admin"

const setAdminAccount = async () => {
  const email = process.env.EMAIL
  if (!email) {
    console.error("Please provide an email")
    process.exit(1)
  }
  const role = process.env.ROLE
  if (!role) {
    console.error("Please provide a role")
    process.exit(1)
  }
  const user = await auth.getUserByEmail(email)
  await auth.setCustomUserClaims(user.uid, { role })
}

setAdminAccount()
