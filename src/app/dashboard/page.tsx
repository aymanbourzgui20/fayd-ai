import { redirect } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { DashboardOverview } from "@/components/dashboard-overview";
import { DirectionalTransition } from "@/components/view-transition-shell";
import { loadServerProgress } from "@/lib/progress-server";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, { data: conversations }, progress] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("conversations")
      .select("id,title,subject,chapter,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(8),
    loadServerProgress(supabase, user.id),
  ]);

  if (!profile) redirect("/onboarding");
  const student = profile as Profile;
  const items = (conversations || []) as Conversation[];

  return (
    <DirectionalTransition>
      <AppFrame name={student.display_name} title="Mon espace" active="dashboard">
        <DashboardOverview student={student} conversations={items} progress={progress} />
      </AppFrame>
    </DirectionalTransition>
  );
}
