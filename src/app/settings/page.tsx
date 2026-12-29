import { redirect } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { SettingsForm } from "@/components/settings-form";
import { DirectionalTransition } from "@/components/view-transition-shell";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (!data) redirect("/onboarding");

  return (
    <DirectionalTransition>
      <AppFrame name={data.display_name} title="Préférences" active="settings">
        <div className="page-content">
          <div className="welcome">
            <div>
              <h1>Mes préférences</h1>
              <p>Fayd s’appuie dessus pour adapter ses explications.</p>
            </div>
          </div>
          <SettingsForm profile={data as Profile} />
        </div>
      </AppFrame>
    </DirectionalTransition>
  );
}
