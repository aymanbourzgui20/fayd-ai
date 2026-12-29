import { AuthForm } from "@/components/auth-form";
import { DirectionalTransition } from "@/components/view-transition-shell";

export default function SignupPage() {
  return (
    <DirectionalTransition>
      <AuthForm mode="signup" />
    </DirectionalTransition>
  );
}
