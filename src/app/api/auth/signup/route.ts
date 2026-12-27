import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(8).max(128),
  inviteCode: z.string().max(200).default(""),
});
export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Informations invalides." }, { status: 400 });
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Vérifie ton adresse e-mail et ton mot de passe (8 caractères minimum)." },
      { status: 400 },
    );
  const requiredCode = process.env.BETA_INVITE_CODE;
  if (requiredCode && parsed.data.inviteCode !== requiredCode)
    return NextResponse.json({ error: "Le code d’invitation est incorrect." }, { status: 403 });
  const supabase = await createClient();
  if (!supabase)
    return NextResponse.json(
      { error: "Supabase n’est pas configuré. Ajoute l’URL et la clé publique dans .env.local." },
      { status: 503 },
    );
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error)
    return NextResponse.json(
      { error: "Inscription impossible. Vérifie les informations et réessaie." },
      { status: 400 },
    );
  return NextResponse.json(
    { hasSession: Boolean(data.session) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
