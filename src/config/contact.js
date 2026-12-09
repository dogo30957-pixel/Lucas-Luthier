// Valores padrão. Na produção, telefones/links/oferta podem ser alterados pelo painel (tabela site_settings).
export const CONTACT = {
  whatsappNumber: "5538998710209",
  whatsappDisplay: "(38) 99871-0209",
  landline: "(38) 2200-7120",
  groupUrl: "https://chat.whatsapp.com/LtKIo7dRwKU6pgrYl4Tp6S",
  instagramUrl: "https://www.instagram.com/lucasluthiermoc/",
  instagramHandle: "@lucasluthiermoc",
  addressShort: "Av. Geraldo Athayde, 1460 - Alto São João, Montes Claros - MG",
  mapsRoute:
    "https://www.google.com/maps/search/?api=1&query=Av.+Geraldo+Athayde,+1460+-+Alto+S%C3%A3o+Jo%C3%A3o,+Montes+Claros+-+MG,+39401-221",
  mapsEmbed:
    "https://maps.google.com/maps?q=Av.%20Geraldo%20Athayde,%201460%20-%20Alto%20S%C3%A3o%20Jo%C3%A3o,%20Montes%20Claros%20-%20MG&t=&z=15&ie=UTF8&iwloc=&output=embed",
};

export const OFFER = { text: "", active: false };

export const wppLink = (text) => `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(text)}`;

export const SETTING_RULES = {
  whatsapp_number: /^\d{12,13}$/,
  instagram_url: /^https:\/\/www\.instagram\.com\/[A-Za-z0-9._]+\/?$/,
  group_url: /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/,
};

// Aplica só valores válidos; qualquer coisa estranha é ignorada.
export function applySettings(rows) {
  const m = Object.fromEntries((rows || []).map((r) => [r.key, r.value]));
  if (SETTING_RULES.whatsapp_number.test(m.whatsapp_number || "")) CONTACT.whatsappNumber = m.whatsapp_number;
  if (m.whatsapp_display) CONTACT.whatsappDisplay = m.whatsapp_display.slice(0, 30);
  if (m.landline) CONTACT.landline = m.landline.slice(0, 30);
  if (SETTING_RULES.instagram_url.test(m.instagram_url || "")) {
    CONTACT.instagramUrl = m.instagram_url;
    CONTACT.instagramHandle = "@" + m.instagram_url.split("/").filter(Boolean).pop();
  }
  if (SETTING_RULES.group_url.test(m.group_url || "")) CONTACT.groupUrl = m.group_url;
  OFFER.text = (m.offer_banner_text || "").slice(0, 160);
  OFFER.active = m.offer_banner_active === "true" && OFFER.text.length > 0;
}
