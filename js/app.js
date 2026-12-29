const state = {
  search: "",
  category: "All",
  city: "All",
  month: "All",
  sort: "date"
};

const views = {
  home: document.getElementById("homeView"),
  events: document.getElementById("eventsView"),
  detail: document.getElementById("detailView"),
  register: document.getElementById("registerView")
};

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date(dateValue + "T12:00:00"));
}

function dateParts(dateValue) {
  const date = new Date(dateValue + "T12:00:00");
  return {
    day: date.getDate(),
    month: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date)
  };
}

function formatPrice(price) {
  return price === 0 ? "Free" : "PKR " + price.toLocaleString("en-PK");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function eventArt(event, extraClass) {
  const parts = dateParts(event.date);
  return `
    <div class="event-art ${extraClass || ""}" style="background:${event.color}">
      <img src="${escapeHtml(event.image)}" alt="${escapeHtml(event.imageAlt)}" loading="lazy">
      <span class="date-badge"><strong>${parts.day}</strong><span>${parts.month}</span></span>
    </div>`;
}

function eventCard(event) {
  return `
    <article class="event-card">
      ${eventArt(event)}
      <div class="event-copy">
        <div class="event-meta">
          <span class="category-label">${escapeHtml(event.category)}</span>
          <span>${escapeHtml(event.city)}</span>
          <span>${escapeHtml(event.time)}</span>
        </div>
        <h3>${escapeHtml(event.title)}</h3>
        <p>${escapeHtml(event.short)}</p>
        <div class="event-footer">
          <div>
            <span class="price">${formatPrice(event.price)}</span>
            <span class="seats">${event.seats} seats left</span>
          </div>
          <a class="card-button" href="#event/${event.id}">View details</a>
        </div>
      </div>
    </article>`;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function renderHome() {
  document.getElementById("eventCount").textContent = EVENTS.length;

  const heroEvent = EVENTS.find((event) => event.featured) || EVENTS[0];
  document.getElementById("heroFeatured").innerHTML = `
    <article class="hero-event">
      ${eventArt(heroEvent)}
      <div class="hero-event-copy">
        <span class="category-label">${escapeHtml(heroEvent.category)} in ${escapeHtml(heroEvent.city)}</span>
        <h2>${escapeHtml(heroEvent.title)}</h2>
        <p>${formatDate(heroEvent.date)} at ${escapeHtml(heroEvent.time)}</p>
        <a class="primary-button" href="#event/${heroEvent.id}">Open event</a>
      </div>
    </article>`;

  document.getElementById("categoryGrid").innerHTML = CATEGORIES.map((category, index) => {
    const count = EVENTS.filter((event) => event.category === category).length;
    return `
      <button class="category-card" type="button" data-category="${escapeHtml(category)}">
        <span class="category-number">0${index + 1}</span>
        <span class="category-copy"><strong>${escapeHtml(category)}</strong><span>${count} ${count === 1 ? "event" : "events"} listed</span></span>
        <span class="category-arrow" aria-hidden="true">↗</span>
      </button>`;
  }).join("");

  document.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.category;
      window.location.hash = "events";
      renderEvents();
    });
  });

  document.getElementById("featuredGrid").innerHTML = EVENTS
    .filter((event) => event.featured)
    .map(eventCard)
    .join("");
}

function renderEvents() {
  const events = EVENTS.filter((event) => state.category === "All" || event.category === state.category);
  document.getElementById("eventsGrid").innerHTML = events.map(eventCard).join("");
  document.getElementById("emptyState").hidden = events.length !== 0;
  document.getElementById("eventsGrid").hidden = events.length === 0;
  document.getElementById("resultsText").textContent =
    events.length === 1 ? "1 event found" : events.length + " events found";
}

function setActiveView(name) {
  Object.entries(views).forEach(([key, view]) => {
    view.classList.toggle("active", key === name);
  });
  document.querySelectorAll(".main-nav a").forEach((link) => {
    const target = link.getAttribute("href").replace("#", "");
    link.classList.toggle("active", target === name || (name === "home" && target === "home"));
  });
  document.getElementById("mainNav").classList.remove("open");
  document.getElementById("menuButton").setAttribute("aria-expanded", "false");
}

function route() {
  const hash = window.location.hash.replace("#", "") || "home";
  const [page, id] = hash.split("/");

  if (page === "events") {
    setActiveView("events");
    renderEvents();
  } else {
    setActiveView("home");
    if (page === "categories" || page === "about") {
      window.setTimeout(() => {
        document.getElementById(page).scrollIntoView({ behavior: "smooth" });
      }, 30);
    } else {
      window.scrollTo({ top: 0 });
    }
  }
}

function bindControls() {
  document.getElementById("heroSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();
  });

  window.addEventListener("hashchange", route);
}

bindControls();
renderHome();
renderEvents();
route();
