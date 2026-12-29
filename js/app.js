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
      <img src="${escapeHtml(event.image.replace("assets/events/", "images/"))}" alt="${escapeHtml(event.imageAlt)}" loading="lazy">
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
