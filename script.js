let sleep = function (ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

function preventDefaultScroll(e) {
  e.preventDefault();
}

function preventScrollKeys(e) {
  const scrollKeys = [
    "ArrowUp",
    "ArrowDown",
    "PageUp",
    "PageDown",
    "Home",
    "End",
    " ",
    "Spacebar",
  ];
  if (scrollKeys.includes(e.key)) {
    e.preventDefault();
  }
}

// Bloquea el desplazamiento sin ocultar la barra de scroll
function disableScroll() {
  window.addEventListener("wheel", preventDefaultScroll, { passive: false });
  window.addEventListener("touchmove", preventDefaultScroll, { passive: false });
  window.addEventListener("keydown", preventScrollKeys, { passive: false });
}

function enableScroll() {
  window.removeEventListener("wheel", preventDefaultScroll, { passive: false });
  window.removeEventListener("touchmove", preventDefaultScroll, { passive: false });
  window.removeEventListener("keydown", preventScrollKeys, { passive: false });
}

window.onload = () => {
  /* Barra de navegación y menú móvil */
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const navBrand = document.querySelector(".nav-brand");
  const links = Array.from(navLinks.querySelectorAll("a"));

  function cerrarMenu() {
    navLinks.classList.remove("abierto");
    menuToggle.classList.remove("activo");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
  }

  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const estaAbierto = navLinks.classList.toggle("abierto");
    menuToggle.classList.toggle("activo", estaAbierto);
    menuToggle.setAttribute("aria-expanded", String(estaAbierto));
    menuToggle.setAttribute("aria-label", estaAbierto ? "Cerrar menú" : "Abrir menú");
  });

  links.forEach((link) => {
    link.addEventListener("click", cerrarMenu);
  });

  if (navBrand) {
    navBrand.addEventListener("click", cerrarMenu);
  }

  document.addEventListener("click", (e) => {
    if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
      cerrarMenu();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navLinks.classList.contains("abierto")) {
      cerrarMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) {
      cerrarMenu();
    }
  });

  /* Estado scrolled del header y resaltado automático de la sección activa */
  const secciones = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function actualizarNavbar() {
    const scrollY = window.scrollY;
    header.classList.toggle("scrolled", scrollY > 40);

    let seccionActivaId = "";
    const limiteInferior = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;

    if (limiteInferior) {
      seccionActivaId = "contacto";
    } else {
      const offset = header.offsetHeight + 80;
      for (const seccion of secciones) {
        if (scrollY + offset >= seccion.offsetTop) {
          seccionActivaId = seccion.id;
        }
      }
    }

    links.forEach((link) => {
      const destino = link.getAttribute("href").slice(1);
      link.classList.toggle("activo", destino === seccionActivaId);
    });
  }

  actualizarNavbar();
  window.addEventListener("scroll", actualizarNavbar, { passive: true });

  /* Ampliación de imágenes de galería y carteles de exposiciones */
  const images = Array.from(
    document.querySelectorAll(".imagen-escultura, .imagen-exposicion")
  );

  for (let image of images) {
    image.addEventListener("click", async () => {
      cerrarMenu();

      let overlay = document.createElement("div");
      overlay.style.position = "fixed";
      overlay.style.top = 0;
      overlay.style.left = 0;
      overlay.style.width = "100%";
      overlay.style.height = "100%";
      overlay.style.opacity = "0";
      overlay.style.zIndex = "1000";
      overlay.style.background = "rgba(0, 0, 0, 0.82)";
      overlay.style.display = "flex";
      overlay.style.alignItems = "center";
      overlay.style.justifyContent = "center";
      overlay.style.padding = "1.5rem";
      overlay.style.cursor = "zoom-out";
      overlay.style.transition = "opacity 0.3s ease";

      let im = document.createElement("img");
      im.setAttribute("src", image.getAttribute("src"));
      im.setAttribute("alt", image.getAttribute("alt") || "");
      im.style.maxWidth = "90vw";
      im.style.maxHeight = "90vh";
      im.style.width = "auto";
      im.style.height = "auto";
      im.style.objectFit = "contain";
      im.style.border = "1px solid whitesmoke";
      im.style.boxShadow = "0 12px 32px rgba(0, 0, 0, 0.5)";
      im.style.userSelect = "none";
      im.style.cursor = "default";
      overlay.appendChild(im);

      document.body.appendChild(overlay);
      await sleep(10);
      overlay.style.opacity = "1";
      disableScroll();

      let cerrando = false;
      async function cerrarOverlay() {
        if (cerrando) return;
        cerrando = true;
        window.removeEventListener("keydown", onEscape);
        overlay.style.opacity = "0";
        await sleep(300);
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
        enableScroll();
      }

      function onEscape(event) {
        if (event.key === "Escape") {
          cerrarOverlay();
        }
      }

      window.addEventListener("keydown", onEscape);

      // Cierra el overlay al hacer clic fuera de la imagen
      overlay.addEventListener("click", (event) => {
        if (event.target === overlay) {
          cerrarOverlay();
        }
      });
    });
  }
};