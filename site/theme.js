(() => {
  let saved;
  try { saved = localStorage.getItem("cloudai-theme"); }
  catch (error) { console.warn("CloudAI: theme preference storage is unavailable.", error); }
  document.documentElement.dataset.theme = saved === "light" || saved === "dark"
    ? saved : "dark";
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector("#theme-toggle");
    if (!button) return;
    const updateLabel = () => button.setAttribute("aria-label", `Switch to ${document.documentElement.dataset.theme === "dark" ? "light" : "dark"} theme`);
    updateLabel();
    button.addEventListener("click", () => {
      const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      updateLabel();
      try { localStorage.setItem("cloudai-theme", theme); }
      catch (error) { console.warn("CloudAI: could not save theme preference.", error); }
    });
  });
})();
