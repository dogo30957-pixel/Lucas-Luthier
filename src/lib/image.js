export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_BYTES = 3 * 1024 * 1024;

// Valida tipo/tamanho, redimensiona (máx. 1000 px) e reencoda em JPEG via canvas.
export function processImage(file) {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_TYPES.includes(file.type)) return reject(new Error("Formato inválido. Use JPEG, PNG ou WebP."));
    if (file.size > MAX_BYTES) return reject(new Error("Cada imagem deve ter até 3 MB."));
    const objUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const scale = Math.min(1, 1000 / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Falha ao processar a imagem."))), "image/jpeg", 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(objUrl); reject(new Error("Arquivo de imagem inválido ou corrompido.")); };
    img.src = objUrl;
  });
}
