import { describe, expect, it } from "vitest";
import type { PublicProfile } from "@/schemas/profile";
import { profileMeta } from "./seo";

const pet = (name: string, gender: "male" | "female" | "unknown") => ({
  name,
  gender,
  species: "dog" as const,
  deceased: false,
});

describe("profileMeta", () => {
  it("describes an active pet", () => {
    const profile = { state: "active", slug: "abcdefgh", pet: pet("Brownie", "male"), contact: null } as PublicProfile;
    expect(profileMeta(profile)).toEqual({
      title: "Brownie · Kodal",
      description: "Perfil de Brownie. Si lo encontraste, contactá a su familia desde acá.",
    });
  });

  it("agrees with the gender when the pet is lost", () => {
    const profile = { state: "lost", slug: "abcdefgh", pet: pet("Mora", "female"), contact: null } as PublicProfile;
    const meta = profileMeta(profile);
    expect(meta.title).toBe("Mora está perdida · Kodal");
    expect(meta.description).toContain("Si la encontraste");
  });

  it("falls back to the default title without a pet", () => {
    expect(profileMeta({ state: "unclaimed", slug: "abcdefgh" })).toEqual({ title: "Kodal · Siempre vuelven a casa" });
  });
});
