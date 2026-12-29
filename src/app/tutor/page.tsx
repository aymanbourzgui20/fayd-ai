import { redirect } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { Tutor } from "@/components/tutor";
import { DirectionalTransition } from "@/components/view-transition-shell";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function TutorPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string }>;
}) {
  const query = await searchParams;
  const subject = query.subject === "Physique-Chimie" ? "Physique-Chimie" : "Mathématiques";
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: conversations }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("conversations")
      .select("id,title,subject,chapter,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(30),
  ]);
  if (!profile) redirect("/onboarding");

  return (
    <DirectionalTransition>
      <AppFrame name={profile.display_name} title="Mon tuteur" active="tutor">
        <Tutor
          profile={profile as Profile}
          conversations={(conversations || []) as Conversation[]}
          initialSubject={subject}
        />
      </AppFrame>
    </DirectionalTransition>
  );
}
