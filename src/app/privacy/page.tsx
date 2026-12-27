import Link from "next/link";
import { Brand } from "@/components/brand";
export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 760, padding: "34px 22px 70px", margin: "auto" }}>
      <Brand />
      <h1 style={{ color: "var(--forest)", marginTop: 55 }}>Confidentialité</h1>
      <p style={{ lineHeight: 1.8, color: "#59645c" }}>
        Fayd conserve les informations de compte, tes préférences d’apprentissage et les
        conversations que tu enregistres afin de fournir le service et retrouver tes séances.
        L’accès est limité à ton compte par l’authentification et les règles de sécurité de la base.
        Les messages nécessaires à la réponse sont envoyés au fournisseur de modèle configuré par
        l’administrateur. Ne partage pas d’informations sensibles dans une conversation. Pour toute
        question sur tes données, contacte la personne qui gère cette instance.
      </p>
      <Link href="/">Retour à l’accueil</Link>
    </main>
  );
}
