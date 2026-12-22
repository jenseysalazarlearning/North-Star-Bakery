const bakeryItems = [
  { id: "sourdough", name: "Country Sourdough", category: "Breads", price: 7.50 },
  { id: "focaccia", name: "Rosemary Focaccia", category: "Breads", price: 8.00 },
  { id: "multigrain", name: "Multigrain Loaf", category: "Breads", price: 8.50 },
  { id: "croissant", name: "Butter Croissant", category: "Pastries", price: 4.00 },
  { id: "cinnamon-roll", name: "Cinnamon Roll", category: "Pastries", price: 4.50 },
  { id: "danish", name: "Fruit Danish", category: "Pastries", price: 4.50 },
  { id: "vanilla-cake", name: "Vanilla Layer Cake", category: "Cakes", price: 40.00 },
  { id: "chocolate-cake", name: "Chocolate Cake", category: "Cakes", price: 45.00 },
  { id: "lemon-cake", name: "Lemon Berry Cake", category: "Cakes", price: 48.00 }
];

const FAVORITES_KEY = "northStarFavorites";
const CUSTOMER_NAME_KEY = "northStarCustomerName";
const CUSTOMER_EMAIL_KEY = "northStarCustomerEmail";
let favorites = loadFavorites();

function loadFavorites() {
  const saved = localStorage.getItem(FAVORITES_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function saveCustomerInfo(name, email) {
  localStorage.setItem(CUSTOMER_NAME_KEY, name);
  localStorage.setItem(CUSTOMER_EMAIL_KEY, email);
}

function toggleFavorite(itemId) {
  if (favorites.includes(itemId)) {
    favorites = favorites.filter(id => id !== itemId);
  } else {
    favorites.push(itemId);
  }
  saveFavorites();
  renderCatalog(currentFilter);
  renderFavoritesSummary();
}

let currentFilter = "All";

function renderCatalog(filterCategory) {
  const catalogEl = document.getElementById("interactive-catalog");
  if (!catalogEl) return;

  currentFilter = filterCategory;
  const filteredItems = filterCategory === "All"
    ? bakeryItems
    : bakeryItems.filter(item => item.category === filterCategory);

  catalogEl.innerHTML = "";
  filteredItems.forEach(item => {
    const isSaved = favorites.includes(item.id);
    const card = document.createElement("div");
    card.className = "item-card";
    card.innerHTML = `
      <div><strong>${item.name}</strong> (${item.category}) - $${item.price.toFixed(2)}</div>
      <button type="button" class="fav-btn ${isSaved ? "saved" : ""}">
        ${isSaved ? "Saved ✓ (Remove)" : "Save Favorite"}
      </button>
    `;
    card.querySelector("button").addEventListener("click", () => toggleFavorite(item.id));
    catalogEl.appendChild(card);
  });
}

function renderFavoritesSummary() {
  const summaryEl = document.getElementById("favorites-summary");
  if (!summaryEl) return;

  if (favorites.length === 0) {
    summaryEl.innerHTML = "<p>No favorites saved yet. Click \"Save Favorite\" on any item above to build your pre-order list.</p>";
    return;
  }

  const savedObjects = bakeryItems.filter(item => favorites.includes(item.id));
  const listHtml = savedObjects.map(item => `<li>${item.name} ($${item.price.toFixed(2)})</li>`).join("");
  summaryEl.innerHTML = `
    <p><strong>${savedObjects.length} item(s) saved for pre-order:</strong></p>
    <ul>${listHtml}</ul>
    <p><a href="contact.html" class="cta-link">Go to Pre-Order Form (auto-fills your saved items) →</a></p>
  `;
}

function setupFilterButtons() {
  const buttons = document.querySelectorAll(".filter-btn");
  if (buttons.length === 0) return;
  buttons.forEach(btn => {
    btn.addEventListener("click", () => {
      buttons.forEach(b => b.classList.remove("active-filter"));
      btn.classList.add("active-filter");
      renderCatalog(btn.dataset.category);
    });
  });
  renderCatalog("All");
  renderFavoritesSummary();
}

function showError(fieldId, message) {
  const errorEl = document.getElementById(`${fieldId}-error`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = message;
  if (inputEl) inputEl.classList.add("input-error");
}

function clearError(fieldId) {
  const errorEl = document.getElementById(`${fieldId}-error`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = "";
  if (inputEl) inputEl.classList.remove("input-error");
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function prefillContactForm() {
  const form = document.getElementById("preorder-form");
  if (!form) return;
  const savedName = localStorage.getItem(CUSTOMER_NAME_KEY);
  const savedEmail = localStorage.getItem(CUSTOMER_EMAIL_KEY);
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const itemDetailsInput = document.getElementById("item-details");

  if (savedName && nameInput) nameInput.value = savedName;
  if (savedEmail && emailInput) emailInput.value = savedEmail;

  if (favorites.length > 0 && itemDetailsInput && itemDetailsInput.value.trim() === "") {
    const names = bakeryItems
      .filter(item => favorites.includes(item.id))
      .map(item => `${item.name} ($${item.price.toFixed(2)})`);
    itemDetailsInput.value = `Pre-order favorites: ${names.join(", ")}`;
  }
}

function handleFormSubmit(event) {
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const requestType = document.getElementById("request-type").value;
  const pickupDate = document.getElementById("pickup-date").value;
  const itemDetails = document.getElementById("item-details").value.trim();
  const statusEl = document.getElementById("form-status");

  ["name", "email", "request-type", "pickup-date", "item-details"].forEach(clearError);
  if (statusEl) statusEl.textContent = "";

  let isValid = true;
  if (name.length < 2) { showError("name", "Please enter your name (at least 2 characters)."); isValid = false; }
  if (!validateEmail(email)) { showError("email", "Please enter a valid email address (example: name@email.com)."); isValid = false; }
  if (requestType === "") { showError("request-type", "Please select whether this is a pre-order or general question."); isValid = false; }
  if (pickupDate === "") { showError("pickup-date", "Please choose a preferred pickup date."); isValid = false; }
  if (itemDetails.length < 5) { showError("item-details", "Please enter at least 5 characters describing your items or question."); isValid = false; }

  if (!isValid) {
    if (statusEl) { statusEl.textContent = "Please fix the highlighted errors above before submitting."; statusEl.className = "status-error"; }
    return;
  }

  saveCustomerInfo(name, email);
  if (statusEl) { statusEl.textContent = `Thanks, ${name}! Your ${requestType} request has been received. Your contact info is saved for next time.`; statusEl.className = "status-success"; }
}

function setupContactForm() {
  const form = document.getElementById("preorder-form");
  if (!form) return;
  prefillContactForm();
  form.addEventListener("submit", handleFormSubmit);
}

document.addEventListener("DOMContentLoaded", () => {
  setupFilterButtons();
  setupContactForm();
});
