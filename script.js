const WHATSAPP_NUMBER = "971562217692";
const AR = document.documentElement.lang === "ar";
document.getElementById("yr").textContent = new Date().getFullYear();
document.querySelectorAll(".links a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("menu-open")));
document.getElementById("quote-form").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const L = AR
    ? ["مرحباً، أرغب في عرض سعر.", "الاسم", "الهاتف", "المنطقة", "المطلوب", "المادة", "الطراز", "المقاس", "ملاحظات"]
    : ["Hi, I'd like a quote.", "Name", "Phone", "Area", "Need", "Material", "Style", "Size", "Notes"];
  const v = [d.name, d.phone, d.area, d.product, d.material, d.style, d.size, d.notes];
  const msg = [L[0], ...v.map((x, i) => `${L[i + 1]}: ${x || "-"}`)].join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
});
