// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "./page";

describe("/confidentialite", () => {
  it("says what is stored, why, how to unsubscribe and who to contact", () => {
    render(<PrivacyPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Confidentialité" })).toBeTruthy();
    for (const name of ["Ce qui est conservé", "Pourquoi", "Combien de temps", "Te désinscrire", "Contact"]) {
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
    }
    expect(screen.getByText(/Ton adresse e-mail, et rien d'autre/)).toBeTruthy();
    expect(screen.getByText(/Une adresse non confirmée n'est pas effacée automatiquement/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "profil GitHub" }).getAttribute("href")).toBe("https://github.com/osessi");
    expect(screen.getByText(/créé par Sêssi Olivier KAKPO/)).toBeTruthy();
  });
});
