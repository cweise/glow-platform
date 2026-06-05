"use server"

import { stripe } from "@/lib/stripe"

export const paymentIntent = async () => {
  const paymentIntent = await stripe.paymentIntents.create({
    amount: 5000,
    currency: "eur",
  })

  return paymentIntent.client_secret
}
