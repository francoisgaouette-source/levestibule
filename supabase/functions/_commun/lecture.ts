// Lecture d'un courriel personnel par Claude (fonction courriel-ecole).
import { noterCout } from "./vestibule.ts";
import { CONSIGNE, SCHEMA, message } from "./courriel.js";

// Courriel de la vie familiale (adresse personnelle) : ce que Claude propose, brut. À passer ensuite dans verifier() (courriel.js).
// deno-lint-ignore no-explicit-any
export async function lireCourriel(o: any, foyer_id: string): Promise<unknown> {
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) throw new Error("La clé ANTHROPIC_API_KEY n'est pas configurée dans Supabase.");
  const modele = Deno.env.get("MODEL_EXTRACTION") || "claude-haiku-5-5";
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    // La réflexion compte dans max_tokens : on laisse de la place, effort bas (extraction simple)
    body: JSON.stringify({ model: modele, max_tokens: 4000, system: CONSIGNE, output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      messages: [{ role: "user", content: message(o) }] }),
  });
  const out = await res.json();
  if (!res.ok) throw new Error("Claude n'a pas répondu : " + (out?.error?.type || res.status));
  await noterCout("courriel-moi", foyer_id, modele, out.usage);
  if (out.stop_reason !== "end_turn") return null; // refus ou réponse coupée : on ne propose rien
  try { return JSON.parse((out.content || []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("")); } catch { return null; }
}
