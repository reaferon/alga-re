(function () {
  "use strict";

  var WHATSAPP_NUMBER = "79013154004";
  var header = document.querySelector(".site-header");
  var nav = document.getElementById("site-nav");
  var toggle = document.getElementById("nav-toggle");
  var form = document.getElementById("contact-form");
  var formError = document.getElementById("form-error");
  var formSuccess = document.getElementById("form-success");

  function isDesktopNav() {
    return window.matchMedia("(min-width: 960px)").matches;
  }

  function setNavOpen(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    if (isDesktopNav()) {
      nav.removeAttribute("aria-hidden");
    } else {
      nav.setAttribute("aria-hidden", open ? "false" : "true");
    }
  }

  function syncNavA11y() {
    if (!nav) return;
    if (isDesktopNav()) {
      setNavOpen(false);
      nav.removeAttribute("aria-hidden");
    } else if (!nav.classList.contains("is-open")) {
      nav.setAttribute("aria-hidden", "true");
    }
  }

  if (toggle && nav) {
    syncNavA11y();
    window.addEventListener("resize", syncNavA11y);

    toggle.addEventListener("click", function () {
      setNavOpen(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setNavOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNavOpen(false);
    });
  }

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -32px 0px", threshold: 0.05 }
    );

    document.querySelectorAll(".reveal").forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  function showError(message) {
    if (!formError) return;
    formError.textContent = message;
    formError.classList.add("is-visible");
    if (formSuccess) formSuccess.classList.remove("is-visible");
  }

  function clearError() {
    if (!formError) return;
    formError.textContent = "";
    formError.classList.remove("is-visible");
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearError();

      var name = (form.elements.namedItem("name") || {}).value || "";
      var phone = (form.elements.namedItem("phone") || {}).value || "";
      var email = (form.elements.namedItem("email") || {}).value || "";
      var message = (form.elements.namedItem("message") || {}).value || "";
      var consent = form.elements.namedItem("consent");

      name = String(name).trim();
      phone = String(phone).trim();
      email = String(email).trim();
      message = String(message).trim();

      if (!name) {
        showError("Укажите имя.");
        form.elements.namedItem("name").focus();
        return;
      }

      if (!phone || phone.replace(/\D/g, "").length < 10) {
        showError("Укажите корректный телефон.");
        form.elements.namedItem("phone").focus();
        return;
      }

      if (!message) {
        showError("Напишите короткое сообщение.");
        form.elements.namedItem("message").focus();
        return;
      }

      if (!consent || !consent.checked) {
        showError("Нужно согласие на обработку данных.");
        consent.focus();
        return;
      }

      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError("Проверьте адрес email.");
        form.elements.namedItem("email").focus();
        return;
      }

      var lines = [
        "Заявка с сайта Альганика",
        "Имя: " + name,
        "Телефон: " + phone
      ];

      if (email) lines.push("Email: " + email);
      lines.push("", message);

      var text = encodeURIComponent(lines.join("\n"));
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + text;

      if (formSuccess) formSuccess.classList.add("is-visible");
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
})();
