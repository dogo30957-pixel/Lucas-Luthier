import { wppLink } from "../config/contact.js";

export default function FloatingWhatsApp() {
  return (
    <a href={wppLink("Olá! Vim pelo site da Lucas Luthier MOC.")} target="_blank" rel="noopener noreferrer"
      className="float-wpp" aria-label="Falar no WhatsApp (abre em nova aba)">
      WhatsApp
    </a>
  );
}
