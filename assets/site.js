/* SITE SETTING: once both sites are live, put Gary's web address between the quotes. */
const OTHER_SITE_URL = "";
if (OTHER_SITE_URL) document.querySelectorAll("[data-other-site]").forEach(a => { a.href = OTHER_SITE_URL; });

const box = document.querySelector("#letter-text");
if (box) document.querySelector("#copy").addEventListener("click", async () => {
  const msg = document.querySelector("#letter-msg");
  try { await navigator.clipboard.writeText(box.value); msg.textContent = "Copied. Add your name and town before you send it."; }
  catch { box.focus(); box.select(); msg.textContent = "Press Ctrl+C (or Cmd+C) to copy the selected text."; }
});
