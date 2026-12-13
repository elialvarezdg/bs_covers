(() => {
  "use strict";

  const WHATSAPP_NUMBER = "5352627046";

  const form = document.getElementById("request-form");

  if (!form) return;

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const authorName = document.getElementById("author-name").value.trim();
    const wattpadUser = document.getElementById("wattpad-user").value.trim();
    const storyGenre = document.getElementById("story-genre").value.trim();
    const storyLink = document.getElementById("story-link").value.trim();
    const storySummary = document.getElementById("story-summary").value.trim();

    const message = [
        "*SOLICITUD DE PORTADA - PORTADAS B.STAR*",
        "  ",
        " --- ",
        "  ",
        "*INFORMACIÓN DEL ESCRITOR*",
        `Nombre de publicación: ${authorName}`,
        `Usuario de Wattpad: ${wattpadUser}`,
        "  ",
        " --- ",
        "  ",
        "*INFORMACIÓN DE LA HISTORIA*",
        `Género: ${storyGenre}`,
        "  ",
        "RESUMEN DE LA HISTORIA",
        storySummary,
        "  ",
        `Enlace: ${storyLink}`,
        "  ",
        " --- ",
        "  ",
        "*CONFIRMACIÓN DE REQUISITOS*",
        "He leído y acepto los requisitos establecidos para solicitar mi portada.",
        "  ",
        "Gracias por considerar Portadas B.Star."
        ].join("\n");

    const whatsappURL =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.location.href = whatsappURL;
  });

})();
