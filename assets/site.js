const box = document.querySelector("#letter-text");
if (box) document.querySelector("#copy").addEventListener("click", async () => {
  const msg = document.querySelector("#letter-msg");
  try { await navigator.clipboard.writeText(box.value); msg.textContent = "Copied. Add your name and town before you send it."; }
  catch { box.focus(); box.select(); msg.textContent = "Press Ctrl+C (or Cmd+C) to copy the selected text."; }
});
