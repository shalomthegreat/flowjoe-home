/* Research: copy buttons for the citation and BibTeX. */
(function () {
  document.querySelectorAll("[data-copy]").forEach(function (b) {
    var label = b.textContent;
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = label; }, 1600); });
    });
  });
})();
