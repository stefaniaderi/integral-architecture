(function () {
  "use strict";

  /* ---- Masonry: ogni cella occupa tante righe da 1px quanto è alta ---- */
  function size(cell) {
    var inner = cell.firstElementChild;
    if (!inner) return;
    var pad = parseFloat(getComputedStyle(cell).paddingBottom) || 0;
    var h = inner.getBoundingClientRect().height + pad;
    cell.style.gridRowEnd = "span " + Math.max(1, Math.ceil(h));
  }

  var cells = document.querySelectorAll(".masonry .cell");

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (e) { size(e.target.parentElement); });
    });
    cells.forEach(function (c) { if (c.firstElementChild) ro.observe(c.firstElementChild); });
  } else {
    var all = function () { cells.forEach(size); };
    window.addEventListener("load", all);
    window.addEventListener("resize", all);
    document.querySelectorAll(".masonry img").forEach(function (img) {
      img.addEventListener("load", function () { size(img.closest(".cell")); });
    });
    all();
  }

  /* ---- Menu ---- */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  if (!burger || !menu) return;

  function setMenu(open) {
    menu.hidden = !open;
    document.documentElement.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? burger.dataset.labelClose : burger.dataset.labelOpen);
  }

  burger.addEventListener("click", function () { setMenu(menu.hidden); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); }
  });
})();
