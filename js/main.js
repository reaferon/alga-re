(() => {
  "use strict";

  const DESKTOP_QUERY = "(min-width: 960px)";
  const header = document.querySelector(".header");
  const nav = document.querySelector("#site-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const form = document.querySelector("#price-form");
  const formStatus = document.querySelector("#form-status");
  const desktopMedia = window.matchMedia(DESKTOP_QUERY);
  let lastFocusedElement = null;

  const focusableSelector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(",");

  function setMenuState(open, returnFocus = false) {
    if (!nav || !menuToggle) return;

    const shouldOpen = open && !desktopMedia.matches;
    nav.classList.toggle("is-open", shouldOpen);
    document.body.classList.toggle("menu-open", shouldOpen);
    menuToggle.setAttribute("aria-expanded", String(shouldOpen));
    menuToggle.setAttribute("aria-label", shouldOpen ? "Закрыть меню" : "Открыть меню");

    if (desktopMedia.matches) {
      nav.removeAttribute("aria-hidden");
      nav.inert = false;
    } else {
      nav.setAttribute("aria-hidden", String(!shouldOpen));
      nav.inert = !shouldOpen;
    }

    if (shouldOpen) {
      lastFocusedElement = document.activeElement;
      const firstFocusable = nav.querySelector(focusableSelector);
      firstFocusable?.focus();
    } else if (returnFocus && lastFocusedElement instanceof HTMLElement) {
      lastFocusedElement.focus();
    }
  }

  function trapMenuFocus(event) {
    if (event.key !== "Tab" || !nav?.classList.contains("is-open")) return;

    const items = [...nav.querySelectorAll(focusableSelector)];
    if (!items.length) return;

    const first = items[0];
    const last = items[items.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (menuToggle && nav) {
    setMenuState(false);

    menuToggle.addEventListener("click", () => {
      setMenuState(!nav.classList.contains("is-open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuState(false, true);
      }
      trapMenuFocus(event);
    });

    desktopMedia.addEventListener("change", () => setMenuState(false));
  }

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  const validators = {
    name(value) {
      return value.trim() ? "" : "Укажите имя";
    },
    phone(value) {
      return value.replace(/\D/g, "").length >= 10 ? "" : "Укажите корректный телефон";
    },
    email(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
        ? ""
        : "Укажите корректный email";
    }
  };

  function setFieldError(field, message) {
    const error = document.querySelector(`#${field.id}-error`);
    field.setAttribute("aria-invalid", String(Boolean(message)));

    if (error) {
      error.textContent = message;
      field.setAttribute("aria-describedby", error.id);
    }
  }

  function validateField(field) {
    const validator = validators[field.name];
    if (!validator) return true;

    const message = validator(field.value);
    setFieldError(field, message);
    return !message;
  }

  if (form) {
    ["name", "phone", "email"].forEach((name) => {
      const field = form.elements.namedItem(name);
      if (!(field instanceof HTMLInputElement)) return;

      field.addEventListener("blur", () => validateField(field));
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.textContent = "";

      const requiredFields = ["name", "phone", "email"]
        .map((name) => form.elements.namedItem(name))
        .filter((field) => field instanceof HTMLInputElement);

      const fieldsValid = requiredFields.map(validateField).every(Boolean);
      const consent = form.elements.namedItem("consent");
      const consentValid = consent instanceof HTMLInputElement && consent.checked;

      if (!consentValid) {
        formStatus.textContent = "Подтвердите согласие на обработку данных.";
      }

      if (!fieldsValid || !consentValid) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const company = String(data.get("company") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const topic = String(data.get("topic") || "Запрос с сайта").trim();

      const subject = `Альганика: ${topic}`;
      const body = [
        "Запрос с сайта alganika.com",
        "",
        `Имя: ${name}`,
        company ? `Организация: ${company}` : "",
        `Телефон: ${phone}`,
        `Email: ${email}`,
        `Тема: ${topic}`
      ].filter(Boolean).join("\n");

      formStatus.textContent = "Открываем почтовую программу для отправки запроса.";
      window.location.href = `mailto:spa@alganika.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  const productImage = document.querySelector("#product-image");
  const packageInputs = [...document.querySelectorAll('input[name="package"]')];
  const productThumbs = [...document.querySelectorAll("[data-product-image]")];
  const productRequestLinks = [...document.querySelectorAll("[data-product-request]")];

  function updateProductVariant(imagePath, packageName) {
    if (productImage && imagePath) {
      productImage.src = imagePath;
      productImage.alt = `Маска Альганика с экстрактом водорослей и голубой глиной, ${packageName.toLowerCase()}`;
    }

    productThumbs.forEach((thumb) => {
      const active = thumb.dataset.productImage === imagePath;
      thumb.classList.toggle("is-active", active);
      thumb.setAttribute("aria-pressed", String(active));
    });

    packageInputs.forEach((input) => {
      input.checked = input.dataset.image === imagePath;
    });

    const subject = `Запрос цены — маска с голубой глиной, ${packageName}`;
    productRequestLinks.forEach((link) => {
      link.href = `mailto:spa@alganika.com?subject=${encodeURIComponent(subject)}`;
    });
  }

  productThumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const matchingInput = packageInputs.find(
        (input) => input.dataset.image === thumb.dataset.productImage
      );
      const packageName = matchingInput?.value || thumb.textContent.trim();
      updateProductVariant(thumb.dataset.productImage, packageName);
    });
  });

  packageInputs.forEach((input) => {
    input.addEventListener("change", () => {
      if (input.checked) updateProductVariant(input.dataset.image, input.value);
    });
  });
})();
