import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_HOST:
      process.env.FIREBASE_STORAGE_EMULATOR_HOST,
  },
}

export default nextConfig
