import { AuthForm } from "@/components/auth-form";
import { DirectionalTransition } from "@/components/view-transition-shell";

export default function LoginPage() {
  return (
    <DirectionalTransition>
      <AuthForm mode="login" />
    </DirectionalTransition>
  );
}
