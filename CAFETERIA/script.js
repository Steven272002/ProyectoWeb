/* ==========================================================================
   MIGA + | Lógica de interacción del sitio
   Cada bloque verifica que sus elementos existan, así funciona en todas
   las páginas sin lanzar errores.
   ========================================================================== */

document.documentElement.classList.add("reveal-on");

document.addEventListener("DOMContentLoaded", () => {
  /* ----------------------------------------------------------------------
     1. TEMA CLARO / OSCURO (se recuerda con localStorage)
     ---------------------------------------------------------------------- */
  const themeToggle = document.getElementById("themeToggle");
  const html = document.documentElement;

  const temaGuardado = localStorage.getItem("miga-tema");
  if (temaGuardado) {
    html.setAttribute("data-theme", temaGuardado);
  }
  actualizarIconoTema();

  function actualizarIconoTema() {
    if (!themeToggle) return;
    const oscuro = html.getAttribute("data-theme") === "dark";
    themeToggle.textContent = oscuro ? "☀️" : "🌙";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nuevo =
        html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", nuevo);
      localStorage.setItem("miga-tema", nuevo);
      actualizarIconoTema();
    });
  }

  /* ----------------------------------------------------------------------
     2. MENÚ HAMBURGUESA (navegación desplegable en móvil)
     ---------------------------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const abierto = navMenu.classList.toggle("open");
      navToggle.classList.toggle("open", abierto);
      navToggle.setAttribute("aria-expanded", abierto ? "true" : "false");
    });

    // Cerrar el menú al elegir un enlace
    navMenu.querySelectorAll("a").forEach((enlace) => {
      enlace.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ----------------------------------------------------------------------
     3. ANIMACIÓN: revelar elementos al hacer scroll
     ---------------------------------------------------------------------- */
  const elementosReveal = document.querySelectorAll(".reveal");
  if (elementosReveal.length && "IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    elementosReveal.forEach((el) => observador.observe(el));
  } else {
    // Sin soporte: mostrar todo
    elementosReveal.forEach((el) => el.classList.add("visible"));
  }

  /* ----------------------------------------------------------------------
     4. GALERÍA / SLIDESHOW (página El espacio)
     ---------------------------------------------------------------------- */
  const slideshow = document.getElementById("slideshow");
  if (slideshow) {
    const slides = slideshow.querySelectorAll(".slide");
    const btnPrev = document.getElementById("slidePrev");
    const btnNext = document.getElementById("slideNext");
    const dotsCont = document.getElementById("slideDots");
    let actual = 0;
    let intervalo;

    // Crear los puntitos de navegación
    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Ir a la imagen " + (i + 1));
      if (i === 0) dot.classList.add("active");
      dot.addEventListener("click", () => {
        mostrarSlide(i);
        reiniciarAuto();
      });
      dotsCont.appendChild(dot);
    });
    const dots = dotsCont.querySelectorAll("button");

    function mostrarSlide(indice) {
      actual = (indice + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === actual));
      dots.forEach((d, i) => d.classList.toggle("active", i === actual));
    }

    function siguiente() {
      mostrarSlide(actual + 1);
    }

    function reiniciarAuto() {
      clearInterval(intervalo);
      intervalo = setInterval(siguiente, 4000);
    }

    if (btnNext)
      btnNext.addEventListener("click", () => {
        siguiente();
        reiniciarAuto();
      });
    if (btnPrev)
      btnPrev.addEventListener("click", () => {
        mostrarSlide(actual - 1);
        reiniciarAuto();
      });

    reiniciarAuto();
  }

  /* ----------------------------------------------------------------------
     5. ACORDEÓN DE PREGUNTAS FRECUENTES (página Visítanos)
     ---------------------------------------------------------------------- */
  const acordeon = document.getElementById("accordion");
  if (acordeon) {
    const headers = acordeon.querySelectorAll(".accordion-header");
    headers.forEach((header) => {
      header.addEventListener("click", () => {
        const item = header.parentElement;
        const panel = header.nextElementSibling;
        const abierto = item.classList.contains("active");

        // Cerrar todos
        acordeon.querySelectorAll(".accordion-item").forEach((it) => {
          it.classList.remove("active");
          it.querySelector(".accordion-header").setAttribute("aria-expanded", "false");
          it.querySelector(".accordion-panel").style.maxHeight = null;
        });

        // Abrir el seleccionado (si estaba cerrado)
        if (!abierto) {
          item.classList.add("active");
          header.setAttribute("aria-expanded", "true");
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  }

  /* ----------------------------------------------------------------------
     6. FORMULARIO DE CONTACTO CON VALIDACIÓN EN EL CLIENTE
     ---------------------------------------------------------------------- */
  const formContacto = document.getElementById("formContacto");
  if (formContacto) {
    const exito = document.getElementById("exitoContacto");
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const regexTel = /^[0-9+\s-]{7,15}$/;

    function marcarError(id, mensaje) {
      const campo = document.getElementById(id);
      const error = document.getElementById(
        "error" + id.charAt(0).toUpperCase() + id.slice(1)
      );
      campo.classList.add("campo-invalido");
      if (error) error.textContent = mensaje;
    }

    function limpiarError(id) {
      const campo = document.getElementById(id);
      const error = document.getElementById(
        "error" + id.charAt(0).toUpperCase() + id.slice(1)
      );
      campo.classList.remove("campo-invalido");
      if (error) error.textContent = "";
    }

    formContacto.addEventListener("submit", (e) => {
      e.preventDefault();
      let valido = true;
      exito.style.display = "none";

      const nombre = document.getElementById("nombre").value.trim();
      const email = document.getElementById("email").value.trim();
      const telefono = document.getElementById("telefono").value.trim();
      const asunto = document.getElementById("asunto").value;
      const mensaje = document.getElementById("mensaje").value.trim();

      // Nombre
      if (nombre.length < 2) {
        marcarError("nombre", "Escribe tu nombre (mínimo 2 letras).");
        valido = false;
      } else limpiarError("nombre");

      // Email
      if (email === "") {
        marcarError("email", "El correo es obligatorio.");
        valido = false;
      } else if (!regexEmail.test(email)) {
        marcarError("email", "Escribe un correo válido (ej: nombre@correo.com).");
        valido = false;
      } else limpiarError("email");

      // Teléfono (opcional, pero si se escribe debe ser válido)
      if (telefono !== "" && !regexTel.test(telefono)) {
        marcarError("telefono", "Teléfono no válido (solo números, 7 a 15 dígitos).");
        valido = false;
      } else limpiarError("telefono");

      // Asunto
      if (asunto === "") {
        marcarError("asunto", "Elige un asunto.");
        valido = false;
      } else limpiarError("asunto");

      // Mensaje
      if (mensaje.length < 10) {
        marcarError("mensaje", "Tu mensaje debe tener al menos 10 caracteres.");
        valido = false;
      } else limpiarError("mensaje");

      if (valido) {
        formContacto.reset();
        exito.style.display = "block";
        exito.scrollIntoView({ behavior: "smooth", block: "center" });
        setTimeout(() => {
          exito.style.display = "none";
        }, 6000);
      }
    });

    // Limpiar el error de cada campo mientras se escribe
    ["nombre", "email", "telefono", "asunto", "mensaje"].forEach((id) => {
      const campo = document.getElementById(id);
      if (campo) campo.addEventListener("input", () => limpiarError(id));
    });
  }

  /* ----------------------------------------------------------------------
     7. CONTADOR DE PEDIDO (botones "Agregar +" de la carta)
     ---------------------------------------------------------------------- */
  const botonesAgregar = document.querySelectorAll(".btn-agregar");
  const contador = document.getElementById("contadorPedido");
  const contadorNumero = document.getElementById("contadorNumero");
  if (botonesAgregar.length && contador && contadorNumero) {
    let total = 0;
    botonesAgregar.forEach((btn) => {
      btn.addEventListener("click", () => {
        total++;
        contadorNumero.textContent = total;
        contador.hidden = false;
        contador.classList.remove("pulso");
        void contador.offsetWidth; // reinicia la animación
        contador.classList.add("pulso");
      });
    });
    contador.addEventListener("click", () => {
      alert("Tu pedido tiene " + total + " artículo(s). ¡Finalízalo por WhatsApp!");
    });
  }

  /* ----------------------------------------------------------------------
     8. VENTANA MODAL DE RESERVAS (página La carta)
     ---------------------------------------------------------------------- */
  const modalReserva = document.getElementById("modalReserva");
  const btnReservar = document.getElementById("btnReservar");
  const cerrarModal = document.getElementById("cerrarModal");
  const formReserva = document.getElementById("formularioReserva");
  const msjConfirmacion = document.getElementById("mensajeConfirmacion");

  if (btnReservar && modalReserva && cerrarModal && formReserva && msjConfirmacion) {
    btnReservar.addEventListener("click", () => {
      modalReserva.style.display = "block";
      formReserva.style.display = "block";
      msjConfirmacion.style.display = "none";
      formReserva.reset();
    });

    cerrarModal.addEventListener("click", () => {
      modalReserva.style.display = "none";
    });

    window.addEventListener("click", (event) => {
      if (event.target === modalReserva) {
        modalReserva.style.display = "none";
      }
    });

    formReserva.addEventListener("submit", (e) => {
      e.preventDefault();
      formReserva.style.display = "none";
      msjConfirmacion.style.display = "block";
      setTimeout(() => {
        modalReserva.style.display = "none";
      }, 3000);
    });
  }
});