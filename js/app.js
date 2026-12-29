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
