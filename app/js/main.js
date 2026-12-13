(() => {
  "use strict";

  const CSV_PATH = "app/assets/data.csv";
  const gallery = document.getElementById("gallery");
  const searchInput = document.getElementById("search-input");
  const genreFilter = document.getElementById("genre-filter");
  const resultsCount = document.getElementById("results-count");

  let covers = [];

  // CSV parser that supports quoted fields, commas and escaped double quotes.
  
  function parseCSV(source) {
    const rows = [];

    // Detectar automáticamente el separador del CSV.
    const firstLine = source.split(/\r?\n/, 1)[0];
    const delimiter = firstLine.includes(";") ? ";" : ",";

    let row = [];
    let field = "";
    let quoted = false;

    for (let i = 0; i < source.length; i++) {
      const char = source[i];

      if (quoted) {
        if (char === '"' && source[i + 1] === '"') {
          field += '"';
          i++;
        } else if (char === '"') {
          quoted = false;
        } else {
          field += char;
        }
      } else if (char === '"') {
        quoted = true;
      } else if (char === delimiter) {
        row.push(field);
        field = "";
      } else if (char === "\n") {
        row.push(field);

        if (row.some(value => value.trim() !== "")) {
          rows.push(row);
        }

        row = [];
        field = "";
      } else if (char !== "\r") {
        field += char;
      }
    }

    row.push(field);

    if (row.some(value => value.trim() !== "")) {
      rows.push(row);
    }

    if (rows.length < 2) return [];

    // Limpiar encabezados y reconocer "genere" como "genre".
    const headers = rows.shift().map((value, index) => {
      let header = value.replace(/^\uFEFF/, "").trim().toLowerCase();

      if (header === "genere") {
        header = "genre";
      }

      return header;
    });

    const required = ["id", "novel", "author", "genre", "image"];

    const missing = required.filter(name => !headers.includes(name));

    if (missing.length) {
      throw new Error(
        `Faltan columnas obligatorias en data.csv: ${missing.join(", ")}.`
      );
    }

    return rows.map(values => {
      const record = {};

      headers.forEach((header, index) => {
        record[header] = (values[index] || "").trim();
      });

      return record;
    }).filter(item =>
      item.id && item.novel && item.author &&
      item.genre && item.image
    );
  }


  function createCard(cover) {
    const card = document.createElement("div");
    card.className = "cover-card";

    const frame = document.createElement("div");
    frame.className = "cover-frame";

    const image = document.createElement("img");
    image.src = cover.image;
    image.alt = `Portada de ${cover.novel}`;
    image.loading = "lazy";
    image.draggable = false;

    image.addEventListener("error", () => {
      frame.replaceChildren();

      const fallback = document.createElement("span");
      fallback.className = "state-message";
      fallback.textContent = "No se pudo cargar esta imagen.";

      frame.appendChild(fallback);
    }, { once: true });

    frame.appendChild(image);
    card.appendChild(frame);

    return card;
  }

  
  function render() {
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const selectedGenre = genreFilter.value;

    const filtered = covers
      .filter(cover => {
        const matchesText = `${cover.novel} ${cover.author}`
          .toLocaleLowerCase("es")
          .includes(query);

        const matchesGenre = !selectedGenre || cover.genre === selectedGenre;

        return matchesText && matchesGenre;
      })
      .sort((a, b) => a.novel.localeCompare(b.novel, "es", {
        sensitivity: "base"
      }));

    gallery.replaceChildren();

    resultsCount.textContent = `${filtered.length} ${
      filtered.length === 1 ? "portada" : "portadas"
    }`;

    if (!filtered.length) {
      const message = document.createElement("p");
      message.className = "state-message";
      message.textContent = covers.length
        ? "No se encontraron portadas con esos criterios."
        : "Todavía no hay portadas en el catálogo. Añade registros a data.csv y guarda las imágenes en la carpeta images.";

      gallery.appendChild(message);
      return;
    }

    filtered.forEach(cover => gallery.appendChild(createCard(cover)));
  }


  function populateGenres() {
    const genres = [...new Set(covers.map(cover => cover.genre))].sort((a, b) => a.localeCompare(b, "es"));
    genreFilter.replaceChildren(new Option("Todos los géneros", ""));
    genres.forEach(genre => genreFilter.add(new Option(genre, genre)));
  }

  searchInput.addEventListener("input", render);
  genreFilter.addEventListener("change", render);

  // Discourage casual image copying; this does not prevent screenshots or network access.
  document.addEventListener("contextmenu", event => event.preventDefault());
  document.addEventListener("dragstart", event => {
    if (event.target instanceof HTMLImageElement) event.preventDefault();
  });

  async function init() {
    try {
      const response = await fetch(CSV_PATH, { cache: "no-store" });
      if (!response.ok) throw new Error(`No se pudo leer ${CSV_PATH} (HTTP ${response.status}).`);
      const buffer = await response.arrayBuffer();

      let csvText;

      try {
        csvText = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
      } catch {
        csvText = new TextDecoder("windows-1252").decode(buffer);
      }

      covers = parseCSV(csvText);
      populateGenres();
      render();
    } catch (error) {
      console.error(error);
      gallery.replaceChildren();
      const message = document.createElement("p");
      message.className = "state-message";
      message.textContent = "No fue posible cargar el catálogo. Comprueba que data.csv exista y que la web se esté ejecutando desde un servidor local.";
      gallery.appendChild(message);
      resultsCount.textContent = "";
    }
  }

  init();
})();
