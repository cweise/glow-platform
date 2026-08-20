/**
 * Fehlerausgabe für die CLI-/Seed-Skripte.
 *
 * Der haeufigste Fall ist ein nicht laufender Emulator — dafuer gibt es einen
 * klaren Hinweis statt eines Firebase-Stacktraces.
 */
export const reportScriptError = (err: unknown): never => {
  const message =
    err instanceof Error ? err.message : typeof err === "string" ? err : ""

  if (message.includes("ECONNREFUSED")) {
    const port = message.match(/127\.0\.0\.1:(\d+)/)?.[1]
    const service =
      port === "9099" ? "Auth" : port === "8080" ? "Firestore" : "Firebase"

    console.error(
      `\nDer ${service}-Emulator ist nicht erreichbar (127.0.0.1:${port ?? "?"}).`,
    )
    console.error(
      "Bitte die Emulatoren in einem zweiten Terminal starten:\n\n  pnpm emulators\n",
    )
    process.exit(1)
  }

  console.error(err)
  process.exit(1)
}
