// =====================================================================
// main.js – The Byte Café
// Team: Partner A __Sheila Kerubo__________________  Partner B __David Ambanya__________________
//
// Loaded with <script type="module">, so it runs after the HTML is parsed.
// Work through the PARTS in order. Write a short comment above each
// piece of code you add, saying WHY it is there.
// =====================================================================
import {
  formatPrice,
  greeting,
  isOpen,
  filterByCategory,
  searchItems,
  orderTotal,
  countItems,
  addToOrder,
  removeFromOrder,
  increaseQty,
  decreaseQty,
} from "./logic.js";

console.log("main.js is running"); // PART 0: check the console

// ---------------------------------------------------------------------
// PART 3 – DOM basics: select elements and change their content
// ---------------------------------------------------------------------
const now = new Date();

// Shows the current year in the footer.
document.querySelector("#year").textContent = now.getFullYear();

// Greets the visitor according to their local time.
document.querySelector("#greeting").textContent =
  `${greeting(now.getHours())}!`;

// Displays the café's current opening status and its matching style.
const openStatus = document.querySelector("#open-status");
if (isOpen(now.getDay(), now.getHours())) {
  openStatus.textContent = "Open now";
  openStatus.classList.add("is-open");
} else {
  openStatus.textContent = "Closed – see you soon";
  openStatus.classList.add("is-closed");
}

// ---------------------------------------------------------------------
// Application state: the data the page is drawn from
// ---------------------------------------------------------------------
let menu = [];
let category = "all"; // the active filter button
let searchText = ""; // what is typed in the search box
let sortBy = "name";
let searchTimer;
let order = loadOrder();

// Restore the visitor's theme choice before the page is first rendered.
const themeToggle = document.querySelector("#theme-toggle");
const darkMode = localStorage.getItem("byteCafeDarkMode") === "true";
document.body.classList.toggle("dark", darkMode);
themeToggle.setAttribute("aria-pressed", String(darkMode));
themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  themeToggle.setAttribute("aria-pressed", String(isDark));
  localStorage.setItem("byteCafeDarkMode", String(isDark));
});

// ---------------------------------------------------------------------
// PART 4 – Render the menu: create one table row per item
// ---------------------------------------------------------------------
const menuBody = document.querySelector("#menu-body");
const menuStatus = document.querySelector("#menu-status");

// 4a. Return a <tr> with five <td>s: name, description, size, price, Add button
function createRow(item) {
  const tr = document.createElement("tr");

  const name = document.createElement("td");
  name.textContent = item.name;

  const description = document.createElement("td");
  description.textContent = item.description;

  const size = document.createElement("td");
  size.textContent = item.size;

  const price = document.createElement("td");
  price.textContent = item.price;
  price.classList.add("num");

  const action = document.createElement("td");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "add-btn";
  button.textContent = "Add";
  button.dataset.id = item.id;
  button.setAttribute("aria-label", `Add ${item.name} to your order`);
  action.append(button);

  tr.append(name, description, size, price, action);
  return tr;
}

// 4b. Empty the table body, then add one row per visible item
function renderMenu() {
  const matches = searchItems(filterByCategory(menu, category), searchText);
  const visible = matches.toSorted((a, b) => {
    if (sortBy === "price-low-high") return a.price - b.price;
    if (sortBy === "price-high-low") return b.price - a.price;
    return a.name.localeCompare(b.name);
  });

  menuBody.replaceChildren();
  for (const item of visible) {
    menuBody.append(createRow(item));
  }

  menuStatus.textContent = visible.length
    ? `Showing ${visible.length} of ${menu.length} items`
    : "No items match your search.";
}

// ---------------------------------------------------------------------
// PART 5 – Events: filter buttons and the search box
// ---------------------------------------------------------------------
// 5a. Filter buttons (one listener on .filters)
const filters = document.querySelector(".filters");
filters.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element ? event.target.closest(".filter") : null;
  if (!button) return;

  category = button.dataset.category;
  const activeButton = filters.querySelector(".filter.is-active");
  if (activeButton) activeButton.classList.remove("is-active");
  button.classList.add("is-active");
  renderMenu();
});

// 5b. Search box ("input" event)
const searchInput = document.querySelector("#search");
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchText = searchInput.value;
    renderMenu();
  }, 300);
});

// Escape resets both menu filters and cancels any pending search update.
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  clearTimeout(searchTimer);
  searchInput.value = "";
  searchText = "";
  category = "all";
  const activeButton = filters.querySelector(".filter.is-active");
  if (activeButton) activeButton.classList.remove("is-active");
  filters.querySelector('[data-category="all"]').classList.add("is-active");
  renderMenu();
});

// Re-sort the current filtered results whenever the sort control changes.
document.querySelector("#sort-menu").addEventListener("change", (event) => {
  sortBy = event.target.value;
  renderMenu();
});

// ---------------------------------------------------------------------
// PART 6 – The order: event delegation + localStorage
// ---------------------------------------------------------------------
const orderList = document.querySelector("#order-list");
const orderEmpty = document.querySelector("#order-empty");

// Handles every Add button, including ones created again when the menu renders.
menuBody.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element ? event.target.closest(".add-btn") : null;
  if (!button) return;

  const id = Number(button.dataset.id);
  const item = menu.find((menuItem) => menuItem.id === id);
  if (!item) {
    console.error(`No menu item found for id ${id}.`);
    return;
  }

  order = addToOrder(order, item);
  saveOrder();
  renderOrder();
});

// 6b. Draw the order (given – read it carefully, you will be asked about it)
function renderOrder() {
  orderList.innerHTML = "";
  for (const line of order) {
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = line.name;

    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.className = "qty-btn decrease-btn";
    decreaseButton.dataset.id = line.id;
    decreaseButton.setAttribute("aria-label", `Decrease ${line.name} quantity`);
    decreaseButton.textContent = "−";

    const quantity = document.createElement("span");
    quantity.className = "qty";
    quantity.textContent = `× ${line.qty}`;

    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.className = "qty-btn increase-btn";
    increaseButton.dataset.id = line.id;
    increaseButton.setAttribute("aria-label", `Increase ${line.name} quantity`);
    increaseButton.textContent = "+";

    const price = document.createElement("span");
    price.className = "line-price";
    price.textContent = formatPrice(line.price * line.qty);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.dataset.id = line.id;
    removeButton.setAttribute(
      "aria-label",
      `Remove ${line.name} from your order`,
    );
    removeButton.textContent = "×";

    li.append(
      name,
      decreaseButton,
      quantity,
      increaseButton,
      price,
      removeButton,
    );
    orderList.append(li);
  }

  orderEmpty.hidden = order.length > 0;
  document.querySelector("#order-total").textContent = formatPrice(
    orderTotal(order),
  );
  document.querySelector("#order-count").textContent = countItems(order);
}

// Delegates remove actions and keeps the clear button in sync with storage.
orderList.addEventListener("click", (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest(".qty-btn, .remove-btn")
      : null;
  if (!button) return;

  const id = Number(button.dataset.id);
  if (button.classList.contains("increase-btn")) {
    order = increaseQty(order, id);
  } else if (button.classList.contains("decrease-btn")) {
    order = decreaseQty(order, id);
  } else {
    order = removeFromOrder(order, id);
  }
  saveOrder();
  renderOrder();
});

document.querySelector("#clear-order").addEventListener("click", () => {
  order = [];
  saveOrder();
  renderOrder();
});

// Stores the order as JSON because localStorage only accepts strings.
function saveOrder() {
  localStorage.setItem("byteCafeOrder", JSON.stringify(order));
}

// Restores the saved order or starts with an empty one.
function loadOrder() {
  const saved = localStorage.getItem("byteCafeOrder");
  return saved ? JSON.parse(saved) : [];
}

// ---------------------------------------------------------------------
// PART 7 – Form validation with the Constraint Validation API
// ---------------------------------------------------------------------
const form = document.querySelector("#booking-form");
const result = document.querySelector("#booking-result");

// 7a. Turn off the browser's own bubbles: we show our own messages
form.noValidate = true;

// 7b. messageFor(input): return a message for the first problem, or ''
function messageFor(input) {
  const v = input.validity;
  if (v.valueMissing) return "Please fill in this field.";
  if (v.typeMismatch) return "Please enter a valid email address.";
  if (v.tooShort) return `Please enter at least ${input.minLength} characters.`;
  if (v.rangeUnderflow || v.rangeOverflow) {
    return `Guests must be between ${input.min} and ${input.max}.`;
  }
  if (v.customError) return input.validationMessage;
  return "";
}

// 7c. checkField(input): show the message under the field; return true if valid
function checkField(input) {
  if (input.id === "date" && input.value) {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const today = `${d.getFullYear()}-${month}-${day}`;
    input.setCustomValidity(
      input.value < today ? "The date cannot be in the past." : "",
    );
  }

  const message = messageFor(input);
  document.querySelector(`#${input.id}-error`).textContent = message;
  input.classList.toggle("is-invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "");
  return message === "";
}

// 7d. Check each input when the user leaves it ("blur")
const fields = form.querySelectorAll("input");
for (const input of fields) {
  input.addEventListener("blur", () => checkField(input));
}

// 7e. Character counter for the message box
const messageBox = document.querySelector("#message");
messageBox.addEventListener("input", () => {
  const count = messageBox.value.length;
  document.querySelector("#message-count").textContent =
    `${count} / 200 characters`;
});

// 7f. On submit: stop the page reloading, check every field, show the result
form.addEventListener("submit", (event) => {
  event.preventDefault();

  let allValid = true;
  for (const input of fields) {
    if (!checkField(input)) allValid = false;
  }

  if (!allValid) {
    form.querySelector(".is-invalid").focus();
    result.textContent = "";
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  result.textContent = `Thank you, ${data.name}! Your table for ${data.guests} on ${data.date} is requested.`;
  form.reset();
  document.querySelector("#message-count").textContent = "0 / 200 characters";
});

// ---------------------------------------------------------------------
// PART 8 – Load the menu with fetch() and async/await
// ---------------------------------------------------------------------
// Fetch the menu JSON so the table is drawn from the external data file.
async function loadMenu() {
  menuStatus.textContent = "Loading the menu…";
  menuStatus.classList.remove("is-error");

  try {
    const response = await fetch("data/menu.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    menu = await response.json();
    renderMenu();
  } catch (error) {
    console.error("Could not load the menu:", error);
    menuStatus.textContent =
      "Sorry, the menu could not be loaded. Please try again.";
    menuStatus.classList.add("is-error");
  }
}

// Load event details from JSON and build the list using text nodes.
async function loadEvents() {
  const eventsStatus = document.querySelector("#events-status");
  const eventList = document.querySelector("#event-list");

  try {
    const response = await fetch("data/events.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const events = await response.json();
    eventList.replaceChildren();
    for (const event of events) {
      const item = document.createElement("li");
      const day = document.createElement("strong");
      day.textContent = event.day;
      item.append(day, document.createTextNode(` – ${event.title}`));

      if (event.tag) {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = event.tag;
        item.append(tag);
      }

      eventList.append(item);
    }
    eventsStatus.textContent = "";
  } catch (error) {
    console.error("Could not load events:", error);
    eventsStatus.textContent = "Sorry, events could not be loaded.";
  }
}

// ---------------------------------------------------------------------
// Start the page
// ---------------------------------------------------------------------
loadMenu();
loadEvents();
renderOrder();
