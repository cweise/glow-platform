/**
 * Einheitliches Ergebnis einer Server Action.
 *
 * Als diskriminierte Union, damit `if (!result.ok)` im Client sauber auf
 * `result.error` schließen kann.
 */
export type ActionResult =
  | { ok: true; warning?: string }
  | { ok: false; error: string }
