export type Profile = {
  id: string;
  display_name: string;
  educational_level: string;
  track: "PC" | "SM";
  preferred_language: "fr" | "ar" | "darija";
  learning_goal: string | null;
  created_at?: string;
};
export type Conversation = {
  id: string;
  title: string;
  subject: string;
  chapter: string | null;
  updated_at: string;
};
export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
};
