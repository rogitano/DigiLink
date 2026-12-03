(() => {
  "use strict";
  const chave = "digisinal.tema";
  const sistema = window.matchMedia("(prefers-color-scheme: dark)");
  let preferencia;
  try { preferencia = localStorage.getItem(chave); } catch { /* Navegação privada. */ }
  if (!["claro", "escuro"].includes(preferencia)) preferencia = null;

  function atualizar() {
    const escuro = (preferencia || (sistema.matches ? "escuro" : "claro")) === "escuro";
    document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
    document.querySelector('meta[name="theme-color"]').content = escuro ? "#101d33" : "#f5f8fc";
    const botao = document.getElementById("tema");
    if (!botao) return;
    const acao = escuro ? "Usar tema claro" : "Usar tema escuro";
    botao.setAttribute("aria-label", acao);
    botao.title = acao;
    botao.querySelector("[aria-hidden]").textContent = escuro ? "☀" : "☾";
    botao.querySelector(".theme-text").textContent = escuro ? "Tema claro" : "Tema escuro";
  }
  atualizar();
  sistema.addEventListener("change", atualizar);
  document.addEventListener("DOMContentLoaded", () => {
    atualizar();
    document.getElementById("tema").addEventListener("click", () => {
      preferencia = document.documentElement.dataset.tema === "escuro" ? "claro" : "escuro";
      try { localStorage.setItem(chave, preferencia); } catch { /* Mantém a escolha na sessão. */ }
      atualizar();
    });
  });
})();
