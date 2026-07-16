(function () {
  "use strict";

  var CART_KEY = "alganika-cart-count";
  var toastTimer;

  function readCartCount() {
    try {
      return Number(window.sessionStorage.getItem(CART_KEY)) || 0;
    } catch (error) {
      return 0;
    }
  }

  function writeCartCount(count) {
    try {
      window.sessionStorage.setItem(CART_KEY, String(count));
    } catch (error) {
      // The page remains usable if browser storage is unavailable.
    }
  }

  function updateCart(count) {
    var button = document.querySelector(".cart-button");
    if (!button) return;
    button.querySelector("span").textContent = String(count);
    button.setAttribute("aria-label", "Корзина, товаров: " + count);
  }

  function showToast(message) {
    var toast = document.querySelector(".toast");
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.querySelector("span").textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 2400);
  }

  function addToCart(name, amount) {
    var count = readCartCount() + (amount || 1);
    writeCartCount(count);
    updateCart(count);
    showToast(name + " добавлен в корзину");
  }

  function initCommon() {
    updateCart(readCartCount());

    document.querySelectorAll("[data-noop]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
      });
    });

    var searchToggle = document.querySelector("[data-search-toggle]");
    var searchInput = document.querySelector(".search-input");
    if (searchToggle && searchInput) {
      searchToggle.addEventListener("click", function () {
        searchInput.hidden = !searchInput.hidden;
        if (!searchInput.hidden) searchInput.focus();
      });
      searchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") window.location.href = "catalog.html";
      });
    }

    document.querySelectorAll("[data-like]").forEach(function (button) {
      button.addEventListener("click", function () {
        button.classList.toggle("liked");
        button.setAttribute("aria-pressed", String(button.classList.contains("liked")));
      });
    });

    document.querySelectorAll("[data-add-cart]").forEach(function (button) {
      button.addEventListener("click", function () {
        var product = button.closest("[data-product-name]");
        var name = product ? product.getAttribute("data-product-name") : "Товар";
        addToCart(name, 1);
      });
    });
  }

  function initHome() {
    var goals = document.querySelector("[data-goals]");
    var selected = document.querySelector("[data-selected-goal]");
    if (!goals || !selected) return;

    goals.addEventListener("click", function (event) {
      var button = event.target.closest("[data-goal]");
      if (!button) return;
      goals.querySelectorAll("[data-goal]").forEach(function (item) {
        item.classList.toggle("active", item === button);
      });
      selected.textContent = button.getAttribute("data-goal");
    });
  }

  function initCatalog() {
    var grid = document.querySelector("[data-product-grid]");
    if (!grid) return;

    var filterInputs = Array.prototype.slice.call(document.querySelectorAll(".filter-group input"));
    var tabButtons = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
    var chips = document.querySelector("[data-selected-filters]");
    var count = document.querySelector("[data-result-count]");
    var products = Array.prototype.slice.call(grid.querySelectorAll(".product-card"));
    var filters = filterInputs.filter(function (input) { return input.checked; }).map(function (input) { return input.value; });

    function hasFilter(value) {
      return filters.indexOf(value) !== -1;
    }

    function setFilter(value, enabled) {
      filters = filters.filter(function (filter) { return filter !== value; });
      if (enabled) filters.push(value);
      render();
    }

    function makeChip(value) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("data-chip", value);
      button.appendChild(document.createTextNode(value));
      var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      var use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#icon-x");
      svg.appendChild(use);
      button.appendChild(svg);
      return button;
    }

    function render() {
      filterInputs.forEach(function (input) {
        input.checked = hasFilter(input.value);
      });
      tabButtons.forEach(function (button) {
        button.classList.toggle("active", hasFilter(button.getAttribute("data-filter")));
      });

      chips.textContent = "";
      filters.forEach(function (filter) {
        chips.appendChild(makeChip(filter));
      });

      var shown = 0;
      products.forEach(function (product) {
        var tags = product.getAttribute("data-tags").split(",");
        var visible = filters.length === 0 || hasFilter("Увлажнение") || tags.some(hasFilter);
        product.hidden = !visible;
        if (visible) shown += 1;
      });
      count.textContent = String(shown);
    }

    filterInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        setFilter(input.value, input.checked);
      });
    });
    tabButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.getAttribute("data-filter");
        setFilter(value, !hasFilter(value));
      });
    });
    chips.addEventListener("click", function (event) {
      var chip = event.target.closest("[data-chip]");
      if (chip) setFilter(chip.getAttribute("data-chip"), false);
    });
    document.querySelectorAll("[data-view]").forEach(function (button) {
      button.addEventListener("click", function () {
        grid.classList.toggle("list", button.getAttribute("data-view") === "list");
        grid.classList.toggle("grid", button.getAttribute("data-view") === "grid");
      });
    });

    render();
  }

  function initProduct() {
    var volumeButtons = document.querySelectorAll("[data-volume]");
    var price = document.querySelector("[data-product-price]");
    volumeButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        volumeButtons.forEach(function (item) {
          item.classList.toggle("active", item === button);
        });
        price.textContent = button.getAttribute("data-price");
      });
    });

    var tabs = document.querySelectorAll("[data-tab]");
    var panels = document.querySelectorAll("[data-tab-panel]");
    tabs.forEach(function (button) {
      button.addEventListener("click", function () {
        var selected = button.getAttribute("data-tab");
        tabs.forEach(function (item) {
          var active = item === button;
          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", String(active));
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-tab-panel") !== selected;
        });
      });
    });

    var scrollButton = document.querySelector("[data-scroll-ingredients]");
    if (scrollButton) {
      scrollButton.addEventListener("click", function () {
        document.querySelector(".ingredients").scrollIntoView({ behavior: "smooth" });
      });
    }

    var protocolButton = document.querySelector("[data-add-protocol]");
    if (protocolButton) {
      protocolButton.addEventListener("click", function () {
        addToCart("Массажный крем с лавандой и розмарином", 3);
      });
    }
  }

  initCommon();
  if (document.body.getAttribute("data-page") === "home") initHome();
  if (document.body.getAttribute("data-page") === "catalog") initCatalog();
  if (document.body.getAttribute("data-page") === "product") initProduct();
}());
