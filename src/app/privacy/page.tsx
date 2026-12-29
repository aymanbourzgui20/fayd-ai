import Link from "next/link";
import { Brand } from "@/components/brand";
import { DirectionalTransition } from "@/components/view-transition-shell";

export default function PrivacyPage() {
  return (
    <DirectionalTransition>
      <main className="privacy-main">
        <Brand />
        <h1>Confidentialité</h1>
        <p>
          Fayd conserve les informations de compte, tes préférences d’apprentissage, ta progression
          sur les leçons et exercices, et les conversations que tu enregistres afin de fournir le
          service et retrouver tes séances. L’accès est limité à ton compte par l’authentification
          et les règles de sécurité de la base. Les messages nécessaires à la réponse sont envoyés
          au fournisseur de modèle configuré par l’administrateur. Ne partage pas d’informations
          sensibles dans une conversation. Pour toute question sur tes données, contacte la personne
          qui gère cette instance.
        </p>
        <Link href="/" className="auth-back" transitionTypes={["nav-back"]}>
          ← Retour à l’accueil
        </Link>
      </main>
    </DirectionalTransition>
  );
}
