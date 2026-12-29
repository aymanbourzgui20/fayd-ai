import type { ComponentProps } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DemoWorkspace } from "@/components/demo-workspace";

vi.mock("next/link", async () => {
  const React = await import("react");
  return {
    default: ({ href, children, ...props }: ComponentProps<"a"> & { href: string }) =>
      React.createElement("a", { ...props, href }, children),
  };
});

describe("DemoWorkspace", () => {
  it("opens a tutoring session and labels its simulated response", async () => {
    const user = userEvent.setup();
    render(<DemoWorkspace />);

    await user.click(screen.getByRole("button", { name: /ouvrir une séance/i }));
    const composer = screen.getByRole("textbox", { name: "Ton message à Fayd" });
    await user.type(composer, "Aide-moi à comprendre les limites");
    await user.keyboard("{Enter}");

    expect(await screen.findByText(/Réponse simulée · Mode démo/)).toBeInTheDocument();
    expect(screen.getByText(/aucune IA n’est appelée/)).toBeInTheDocument();
  });

  it("lets students study a lesson, review a memory card, practice an exercise, and ask Fayd", async () => {
    const user = userEvent.setup();
    render(<DemoWorkspace />);

    await user.click(screen.getByRole("button", { name: /Leçons & Mémoire/i }));
    expect(screen.getByRole("heading", { name: "Limites et continuité" })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Mémoriser/i }));
    await user.click(screen.getByRole("button", { name: "Afficher la réponse" }));
    await user.click(screen.getByRole("button", { name: "Acquis" }));

    await user.click(screen.getByRole("tab", { name: /S’exercer/i }));
    const numericInput = screen.getByLabelText(
      /Ta réponse numérique pour Prolongement par continuité/i,
    );
    await user.type(numericInput, "6");

    const verifyButtons = screen.getAllByRole("button", { name: "Vérifier" });
    await user.click(verifyButtons[1]);
    expect(screen.getByText(/Bravo, la valeur est juste/i)).toBeInTheDocument();

    const helpButtons = screen.getAllByRole("button", { name: /Aide de Fayd/i });
    await user.click(helpButtons[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Un indice" }));
    expect(await screen.findByText(/Réponse simulée · Mode démo/)).toBeInTheDocument();
  });
});
