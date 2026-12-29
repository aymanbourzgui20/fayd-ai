import { redirect } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { LearningWorkspace, type LearningMode } from "@/components/learning-workspace";
import { DirectionalTransition } from "@/components/view-transition-shell";
import { loadServerProgress } from "@/lib/progress-server";
import { createClient } from "@/lib/supabase/server";
import type { Profile, Subject } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; chapter?: string; mode?: string }>;
}) {
  const query = await searchParams;
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, progress] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    loadServerProgress(supabase, user.id),
  ]);

  if (!profile) redirect("/onboarding");

  const initialSubject: Subject | undefined =
    query.subject === "Mathématiques" || query.subject === "Physique-Chimie"
      ? query.subject
      : undefined;
  const initialMode: LearningMode =
    query.mode === "cards" ? "cards" : query.mode === "practice" ? "practice" : "lesson";

  return (
    <DirectionalTransition>
      <AppFrame name={profile.display_name} title="Leçons & Mémoire" active="learn">
        <LearningWorkspace
          profile={profile as Profile}
          initialProgress={progress}
          initialSubject={initialSubject}
          initialChapterId={query.chapter}
          initialMode={initialMode}
        />
      </AppFrame>
    </DirectionalTransition>
  );
}
