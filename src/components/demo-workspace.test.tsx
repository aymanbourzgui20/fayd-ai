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
});
