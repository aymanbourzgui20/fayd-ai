import { notFound, redirect } from "next/navigation";
import { AppFrame } from "@/components/app-frame";
import { Tutor } from "@/components/tutor";
import { DirectionalTransition } from "@/components/view-transition-shell";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, Message, Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id,title,subject,chapter,updated_at")
    .eq("id", conversationId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!conversation) notFound();

  const [{ data: profile }, { data: list }, { data: messages }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase
      .from("conversations")
      .select("id,title,subject,chapter,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(30),
    supabase
      .from("messages")
      .select("id,role,content,created_at")
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
  ]);
  if (!profile) redirect("/onboarding");

  return (
    <DirectionalTransition>
      <AppFrame name={profile.display_name} title="Mon tuteur" active="tutor">
        <Tutor
          profile={profile as Profile}
          conversations={(list || []) as Conversation[]}
          initialSubject={conversation.subject}
          initialConversation={conversation as Conversation}
          initialMessages={(messages || []) as Message[]}
        />
      </AppFrame>
    </DirectionalTransition>
  );
}
