const state = {
  search: "",
  category: "All",
  city: "All",
  month: "All",
  sort: "date",
  registeredEventIds: new Set()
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
      syncFilterControls();
      window.location.hash = "events";
      renderEvents();
    });
  });

  document.getElementById("featuredGrid").innerHTML = EVENTS
    .filter((event) => event.featured)
    .map(eventCard)
    .join("");
}

function buildFilterOptions() {
  const categorySelect = document.getElementById("categorySelect");
  const citySelect = document.getElementById("citySelect");
  const monthSelect = document.getElementById("monthSelect");
  const cities = [...new Set(EVENTS.map((event) => event.city))].sort();
  const months = [...new Set(EVENTS.map((event) => event.date.slice(0, 7)))].sort();

  categorySelect.innerHTML = ["All", ...CATEGORIES]
    .map((category) => `<option value="${escapeHtml(category)}">${category === "All" ? "All categories" : escapeHtml(category)}</option>`)
    .join("");

  citySelect.innerHTML = ["All", ...cities]
    .map((city) => `<option value="${escapeHtml(city)}">${city === "All" ? "All cities" : escapeHtml(city)}</option>`)
    .join("");

  monthSelect.innerHTML = ["All", ...months]
    .map((month) => {
      const label = month === "All"
        ? "All months"
        : new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" })
            .format(new Date(month + "-01T12:00:00"));
      return `<option value="${escapeHtml(month)}">${escapeHtml(label)}</option>`;
    })
    .join("");

  document.getElementById("categoryPills").innerHTML = ["All", ...CATEGORIES]
    .map((category) => `<button class="pill" type="button" data-pill="${escapeHtml(category)}">${escapeHtml(category)}</button>`)
    .join("");

  document.querySelectorAll("[data-pill]").forEach((button) => {
    button.addEventListener("click", () => {
      state.category = button.dataset.pill;
      syncFilterControls();
      renderEvents();
    });
  });
}

function syncFilterControls() {
  document.getElementById("searchInput").value = state.search;
  document.getElementById("categorySelect").value = state.category;
  document.getElementById("citySelect").value = state.city;
  document.getElementById("monthSelect").value = state.month;
  document.getElementById("sortSelect").value = state.sort;
  document.querySelectorAll("[data-pill]").forEach((button) => {
    button.classList.toggle("active", button.dataset.pill === state.category);
  });
}

function filteredEvents() {
  const keyword = state.search.trim().toLowerCase();
  const result = EVENTS.filter((event) => {
    const searchable = [event.title, event.category, event.city, event.venue, event.short, event.organizer]
      .join(" ")
      .toLowerCase();
    return (!keyword || searchable.includes(keyword)) &&
      (state.category === "All" || event.category === state.category) &&
      (state.city === "All" || event.city === state.city) &&
      (state.month === "All" || event.date.startsWith(state.month));
  });

  return result.sort((a, b) => {
    if (state.sort === "price-low") return a.price - b.price;
    if (state.sort === "price-high") return b.price - a.price;
    if (state.sort === "seats") return b.seats - a.seats;
    return new Date(a.date) - new Date(b.date);
  });
}

function renderEvents() {
  const events = filteredEvents();
  document.getElementById("eventsGrid").innerHTML = events.map(eventCard).join("");
  document.getElementById("emptyState").hidden = events.length !== 0;
  document.getElementById("eventsGrid").hidden = events.length === 0;
  document.getElementById("resultsText").textContent =
    events.length === 1 ? "1 event found" : events.length + " events found";
  syncFilterControls();
}

function clearFilters() {
  state.search = "";
  state.category = "All";
  state.city = "All";
  state.month = "All";
  state.sort = "date";
  document.getElementById("heroSearch").value = "";
  renderEvents();
}

function findEvent(id) {
  return EVENTS.find((event) => event.id === Number(id));
}

function renderDetail(id) {
  const event = findEvent(id);
  const content = document.getElementById("detailContent");

  if (!event) {
    content.innerHTML = `
      <div class="empty-state">
        <h1>Event not found</h1>
        <p>This event may have been removed.</p>
        <a class="primary-button" href="#events">Back to events</a>
      </div>`;
    return;
  }

  const registered = state.registeredEventIds.has(event.id);
  content.innerHTML = `
    <a class="back-link" href="#events">Back to all events</a>
    <article class="detail-card">
      ${eventArt(event, "detail-art")}
      <div class="detail-grid">
        <div>
          <span class="category-label">${escapeHtml(event.category)}</span>
          <h1>${escapeHtml(event.title)}</h1>
          <p class="lead">${escapeHtml(event.short)}</p>
          <h2>About this event</h2>
          <p>${escapeHtml(event.description)}</p>
          <h2>Who should attend</h2>
          <p>${escapeHtml(event.audience)}</p>
        </div>
        <aside class="detail-facts">
          <h2>Event details</h2>
          <div class="fact"><span>Date</span><strong>${formatDate(event.date)}</strong></div>
          <div class="fact"><span>Time</span><strong>${escapeHtml(event.time)}</strong></div>
          <div class="fact"><span>Venue</span><strong>${escapeHtml(event.venue.trim())}, ${escapeHtml(event.city)}</strong></div>
          <div class="fact"><span>Organizer</span><strong>${escapeHtml(event.organizer)}</strong></div>
          <div class="fact"><span>Ticket</span><strong>${formatPrice(event.price)}</strong></div>
          <div class="fact"><span>Availability</span><strong>${event.seats} seats left</strong></div>
          <a class="primary-button" href="#register/${event.id}" style="display:block;text-align:center">
            ${registered ? "Register another person" : "Register for this event"}
          </a>
        </aside>
      </div>
    </article>`;
}

function fieldError(input, message) {
  const field = input.closest(".form-field");
  field.classList.toggle("invalid", Boolean(message));
  field.querySelector("small").textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
  return !message;
}

function validateRegistration(form) {
  const name = form.elements.fullName;
  const email = form.elements.email;
  const phone = form.elements.phone;
  const cleanPhone = phone.value.replace(/[\s()-]/g, "");

  const checks = [
    fieldError(name, name.value.trim().length >= 3 ? "" : "Enter your full name."),
    fieldError(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Enter a valid email address."),
    fieldError(phone, /^\+?[0-9]{10,15}$/.test(cleanPhone) ? "" : "Enter a valid phone number with country code.")
  ];

  const firstInvalid = form.querySelector(".form-field.invalid input");
  if (firstInvalid) firstInvalid.focus();
  return checks.every(Boolean);
}

function renderRegister(id) {
  const event = findEvent(id);
  const content = document.getElementById("registerContent");

  if (!event) {
    content.innerHTML = `
      <div class="empty-state">
        <h1>Event not found</h1>
        <p>Choose an event before registering.</p>
        <a class="primary-button" href="#events">View events</a>
      </div>`;
    return;
  }

  content.innerHTML = `
    <a class="back-link" href="#event/${event.id}">Back to event details</a>
    <div class="register-grid">
      <aside class="register-summary">
        ${eventArt(event)}
        <div class="register-summary-copy">
          <span class="category-label">${escapeHtml(event.category)} in ${escapeHtml(event.city)}</span>
          <h1>${escapeHtml(event.title)}</h1>
          <p>${formatDate(event.date)} at ${escapeHtml(event.time)}</p>
          <p>${escapeHtml(event.venue.trim())}</p>
          <p><strong>${formatPrice(event.price)}</strong> per person. ${event.seats} seats left.</p>
        </div>
      </aside>
      <section class="form-card" id="formCard">
        <h2>Register</h2>
        <p>Fill in your details. This sample form validates the information in your browser and does not send it to a server.</p>
        <form id="registrationForm" novalidate>
          <div class="form-field">
            <label for="fullName">Full name</label>
            <input id="fullName" name="fullName" type="text" autocomplete="name" placeholder="Your full name">
            <small></small>
          </div>
          <div class="form-field">
            <label for="email">Email address</label>
            <input id="email" name="email" type="email" autocomplete="email" placeholder="name@example.com">
            <small></small>
          </div>
          <div class="form-field">
            <label for="phone">WhatsApp number</label>
            <input id="phone" name="phone" type="tel" autocomplete="tel" placeholder="+92 300 1234567">
            <small></small>
          </div>
          <button class="primary-button" type="submit">Complete registration</button>
        </form>
      </section>
    </div>`;

  const form = document.getElementById("registrationForm");
  form.addEventListener("input", (inputEvent) => {
    if (inputEvent.target.closest(".form-field.invalid")) {
      validateRegistration(form);
    }
  });

  form.addEventListener("submit", (submitEvent) => {
    submitEvent.preventDefault();
    if (!validateRegistration(form)) {
      showToast("Please fix the highlighted fields.");
      return;
    }

    const name = form.elements.fullName.value.trim();
    if (!state.registeredEventIds.has(event.id) && event.seats > 0) {
      event.seats -= 1;
      state.registeredEventIds.add(event.id);
    }

    document.getElementById("formCard").innerHTML = `
      <div class="success-box">
        <span class="success-mark" aria-hidden="true">✓</span>
        <h2>Registration complete</h2>
        <p>Thank you, ${escapeHtml(name)}. Your place for ${escapeHtml(event.title)} has been recorded in this sample project.</p>
        <p>${formatDate(event.date)} at ${escapeHtml(event.time)}, ${escapeHtml(event.venue.trim())}, ${escapeHtml(event.city)}.</p>
        <div class="success-actions">
          <a class="primary-button" href="#event/${event.id}">View event</a>
          <a class="secondary-button" href="#events">Browse more events</a>
        </div>
      </div>`;
    showToast("Registration complete.");
    renderHome();
    renderEvents();
  });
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
  } else if (page === "event") {
    setActiveView("detail");
    renderDetail(id);
    window.scrollTo({ top: 0 });
  } else if (page === "register") {
    setActiveView("register");
    renderRegister(id);
    window.scrollTo({ top: 0 });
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
  document.getElementById("menuButton").addEventListener("click", () => {
    const nav = document.getElementById("mainNav");
    const open = nav.classList.toggle("open");
    document.getElementById("menuButton").setAttribute("aria-expanded", String(open));
  });

  document.getElementById("heroSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    state.search = document.getElementById("heroSearch").value;
    window.location.hash = "events";
    renderEvents();
  });

  document.getElementById("searchInput").addEventListener("input", (event) => {
    state.search = event.target.value;
    renderEvents();
  });
  document.getElementById("categorySelect").addEventListener("change", (event) => {
    state.category = event.target.value;
    renderEvents();
  });
  document.getElementById("citySelect").addEventListener("change", (event) => {
    state.city = event.target.value;
    renderEvents();
  });
  document.getElementById("monthSelect").addEventListener("change", (event) => {
    state.month = event.target.value;
    renderEvents();
  });
  document.getElementById("sortSelect").addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderEvents();
  });
  document.getElementById("clearFilters").addEventListener("click", clearFilters);
  document.getElementById("emptyClear").addEventListener("click", clearFilters);
  window.addEventListener("hashchange", route);
}

buildFilterOptions();
bindControls();
renderHome();
renderEvents();
route();
