const STORAGE_KEYS = {
  pickupList: "northStarPickupList",
  customerInfo: "northStarCustomerInfo"
};

const BAKERY_ITEMS = [
  { id: "sourdough", name: "Country Sourdough Loaf", category: "Breads", price: 8.5 },
  { id: "croissant", name: "Butter Croissant", category: "Pastries", price: 4.25 },
  { id: "cinnamon-roll", name: "Cardamom Cinnamon Roll", category: "Pastries", price: 4.75 },
  { id: "oat-loaf", name: "Local Oat & Seed Loaf", category: "Breads", price: 9.0 }
];

let pickupList = [];

function loadPickupList() {
  const saved = localStorage.getItem(STORAGE_KEYS.pickupList);
  if (!saved) {
    pickupList = [];
    return;
  }
  try {
    const parsed = JSON.parse(saved);
    pickupList = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    pickupList = [];
  }
}

function savePickupList() {
  localStorage.setItem(STORAGE_KEYS.pickupList, JSON.stringify(pickupList));
}

function findItemById(itemId) {
  return BAKERY_ITEMS.find((item) => item.id === itemId);
}

function togglePickupItem(itemId) {
  const item = findItemById(itemId);
  if (!item) return;

  const index = pickupList.indexOf(item.id);
  if (index === -1) {
    pickupList.push(item.id);
  } else {
    pickupList.splice(index, 1);
  }

  savePickupList();
  renderPickupSummary();
  updatePickupButtons();
}

function clearPickupList() {
  pickupList = [];
  savePickupList();
  renderPickupSummary();
  updatePickupButtons();
}

function updatePickupButtons() {
  const buttons = document.querySelectorAll("[data-pickup-id]");
  buttons.forEach((btn) => {
    const id = btn.getAttribute("data-pickup-id");
    const isSelected = pickupList.includes(id);
    btn.textContent = isSelected ? "Remove from Pickup List" : "Add to Pickup List";
    btn.setAttribute("aria-pressed", String(isSelected));
  });
}

function renderPickupSummary() {
  const container = document.getElementById("pickup-list-container");
  const countEl = document.getElementById("pickup-count");
  const totalEl = document.getElementById("pickup-total");
  if (!container) return;

  const selectedItems = pickupList
    .map((id) => findItemById(id))
    .filter(Boolean);

  if (countEl) {
    countEl.textContent = String(selectedItems.length);
  }

  const total = selectedItems.reduce((sum, item) => sum + item.price, 0);
  if (totalEl) {
    totalEl.textContent = `$${total.toFixed(2)}`;
  }

  container.innerHTML = "";
  if (selectedItems.length === 0) {
    const emptyMsg = document.createElement("p");
    emptyMsg.textContent = "No items selected yet. Choose an item above to start your pickup list.";
    container.appendChild(emptyMsg);
    return;
  }

  const ul = document.createElement("ul");
  selectedItems.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.name} ($${item.price.toFixed(2)})`;
    ul.appendChild(li);
  });
  container.appendChild(ul);
}

function initPickupFeature() {
  const menuContainer = document.getElementById("bakery-menu-controls");
  const summaryContainer = document.getElementById("pickup-list-container");
  if (!menuContainer && !summaryContainer) return;

  loadPickupList();

  if (menuContainer) {
    menuContainer.innerHTML = "";
    BAKERY_ITEMS.forEach((item) => {
      const row = document.createElement("div");
      row.style.marginBottom = "0.75rem";

      const label = document.createElement("span");
      label.textContent = `${item.name} — $${item.price.toFixed(2)} `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-pickup-id", item.id);
      btn.addEventListener("click", () => togglePickupItem(item.id));

      row.appendChild(label);
      row.appendChild(btn);
      menuContainer.appendChild(row);
    });

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.textContent = "Clear Pickup List";
    clearBtn.style.marginTop = "0.5rem";
    clearBtn.addEventListener("click", clearPickupList);
    menuContainer.appendChild(clearBtn);
  }

  renderPickupSummary();
  updatePickupButtons();
}

function getFieldErrorElement(input) {
  let errorEl = input.parentElement.querySelector(".field-error");
  if (!errorEl) {
    errorEl = document.createElement("div");
    errorEl.className = "field-error";
    errorEl.style.color = "#8B1E1E";
    errorEl.style.fontSize = "0.9rem";
    errorEl.style.fontWeight = "700";
    errorEl.style.marginTop = "0.25rem";
    input.insertAdjacentElement("afterend", errorEl);
  }
  return errorEl;
}

function setFieldError(input, message) {
  const errorEl = getFieldErrorElement(input);
  errorEl.textContent = message;
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function findInputByLabelText(form, labelText) {
  const labels = Array.from(form.querySelectorAll("label"));
  const match = labels.find((lbl) => lbl.textContent.toLowerCase().includes(labelText.toLowerCase()));
  if (!match) return null;
  if (match.htmlFor) {
    return form.querySelector(`#${match.htmlFor}`);
  }
  return match.querySelector("input, textarea, select") || match.nextElementSibling;
}

function validateNameField(nameInput) {
  if (!nameInput) return true;
  const value = nameInput.value.trim();
  if (value.length < 2) {
    setFieldError(nameInput, "Please enter your full name (at least 2 characters).");
    return false;
  }
  setFieldError(nameInput, "");
  return true;
}

function validateEmailField(emailInput) {
  if (!emailInput) return true;
  const value = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(value)) {
    setFieldError(emailInput, "Please enter a valid email address (such as name@example.com).");
    return false;
  }
  setFieldError(emailInput, "");
  return true;
}

function saveCustomerInfo(nameValue, emailValue) {
  const payload = {
    fullName: nameValue.trim(),
    email: emailValue.trim()
  };
  localStorage.setItem(STORAGE_KEYS.customerInfo, JSON.stringify(payload));
}

function restoreCustomerInfo(nameInput, emailInput) {
  const raw = localStorage.getItem(STORAGE_KEYS.customerInfo);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (nameInput && data.fullName && !nameInput.value) {
      nameInput.value = data.fullName;
    }
    if (emailInput && data.email && !emailInput.value) {
      emailInput.value = data.email;
    }
  } catch (err) {
    // Ignore malformed storage data
  }
}

function initContactValidation() {
  const form = document.querySelector("form");
  if (!form) return;

  const nameInput = findInputByLabelText(form, "Full Name");
  const emailInput = findInputByLabelText(form, "Email");

  restoreCustomerInfo(nameInput, emailInput);

  if (nameInput) {
    nameInput.addEventListener("input", () => validateNameField(nameInput));
  }
  if (emailInput) {
    emailInput.addEventListener("input", () => validateEmailField(emailInput));
  }

  form.addEventListener("submit", (event) => {
    const isNameValid = validateNameField(nameInput);
    const isEmailValid = validateEmailField(emailInput);

    if (!isNameValid || !isEmailValid) {
      event.preventDefault();
      return;
    }

    saveCustomerInfo(
      nameInput ? nameInput.value : "",
      emailInput ? emailInput.value : ""
    );
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initPickupFeature();
  initContactValidation();
});
