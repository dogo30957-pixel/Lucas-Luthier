import { describe, it, expect } from "vitest";
import { normalizePrice } from "./price.js";
import { wppLink, applySettings, CONTACT, OFFER } from "../config/contact.js";

describe("normalizePrice", () => {
  it("aceita formatos comuns", () => {
    expect(normalizePrice("4.800,00")).toBe("4.800,00");
    expect(normalizePrice("4800")).toBe("4.800,00");
    expect(normalizePrice("R$ 4.800,00")).toBe("4.800,00");
    expect(normalizePrice("4800.50")).toBe("4.800,50");
  });
  it("rejeita inválidos e negativos", () => {
    expect(normalizePrice("abc")).toBeNull();
    expect(normalizePrice("-10")).toBeNull();
    expect(normalizePrice("")).toBeNull();
  });
});

describe("wppLink", () => {
  it("monta link com texto codificado", () => {
    expect(wppLink("Olá! *x*")).toBe("https://wa.me/5538998710209?text=" + encodeURIComponent("Olá! *x*"));
  });
});

describe("applySettings", () => {
  it("ignora valores inválidos e aceita válidos", () => {
    applySettings([{ key: "whatsapp_number", value: "abc" }, { key: "group_url", value: "http://evil.com" }]);
    expect(CONTACT.whatsappNumber).toBe("5538998710209");
    expect(CONTACT.groupUrl).toContain("chat.whatsapp.com");
    applySettings([{ key: "offer_banner_text", value: "Promo" }, { key: "offer_banner_active", value: "true" }]);
    expect(OFFER.active).toBe(true);
  });
});
