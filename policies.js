const policyText = Array.from(document.querySelectorAll("[data-hi]"), (element) => ({
  element,
  english: element.textContent
}));
const policyLogo = document.querySelector("[data-hi-alt]");
const englishLogo = policyLogo.alt;

function applyPolicyLanguage() {
  let language = "hi";
  try {
    if (localStorage.getItem("fc_lang") === "en") language = "en";
  } catch { /* Use the storefront's default when storage is inaccessible. */ }

  document.documentElement.lang = language;
  const hindi = language === "hi";
  for (const { element, english } of policyText) {
    element.textContent = hindi ? element.dataset.hi : english;
  }
  policyLogo.alt = hindi ? policyLogo.dataset.hiAlt : englishLogo;
}

applyPolicyLanguage();
window.addEventListener("pageshow", applyPolicyLanguage);
