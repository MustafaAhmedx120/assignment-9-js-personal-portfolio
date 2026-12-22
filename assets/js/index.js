var html = document.documentElement;
var body = document.body;

var themes = [
  { name: "purple", primary: "#6366f1", secondary: "#8b5cf6", accent: "#a855f7" },
  { name: "pink", primary: "#ec4899", secondary: "#f97316", accent: "#fb923c" },
  { name: "green", primary: "#10b981", secondary: "#059669", accent: "#047857" },
  { name: "blue", primary: "#3b82f6", secondary: "#06b6d4", accent: "#0ea5e9" },
  { name: "red", primary: "#f43f5e", secondary: "#ef4444", accent: "#e11d48" },
  { name: "orange", primary: "#f59e0b", secondary: "#ea580c", accent: "#d97706" },
];

var fonts = ["alexandria", "tajawal", "cairo"];

var allRegex = {
  regexName: /^(?=.{3,40}$)[a-zA-Z\u0621-\u0652]+(\s+[a-zA-Z\u0621-\u0652]+)*$/,
  regexEmail: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  regexPhone: /^(\+20|0020|0)1[0125][0-9]{8}$/,
  regexDetails: /^[\s\S]{10,500}$/,
};

var errorMessages = {
  name: "اكتب اسم صحيح (حروف فقط، من 3 لـ 40 حرف)",
  email: "اكتب بريد إلكتروني صحيح زي example@email.com",
  phone: "اكتب رقم مصري صحيح زي 01012345678",
  details: "تفاصيل المشروع لازم تكون من 10 لـ 500 حرف",
  projectType: "اختار نوع المشروع",
  budget: "اختار الميزانية",
};

var settingsToggle = document.getElementById("settings-toggle");
var settingsSidebar = document.getElementById("settings-sidebar");
var closeSettingsBtn = document.getElementById("close-settings");
var resetSettingsBtn = document.getElementById("reset-settings");
var themeToggleBtn = document.getElementById("theme-toggle-button");
var colorsGrid = document.getElementById("theme-colors-grid");
var fontOptions = document.querySelectorAll(".font-option");
var customSelects = document.querySelectorAll(".custom-select-wrapper");
var contactForm = document.querySelector("#contact form");

var nameInput = document.getElementById("full-name");
var emailInput = document.getElementById("email");
var phoneInput = document.getElementById("phone");
var detailsInput = document.getElementById("project-details");
var projectTypeSelect = customSelects[0];
var budgetSelect = customSelects[1];

var currentTheme = localStorage.getItem("themeColor") || "purple";
var currentFont = localStorage.getItem("font") || "tajawal";
var currentMode = localStorage.getItem("mode") || "dark";

function openSettings() {
  settingsSidebar.classList.remove("translate-x-full");
  settingsSidebar.setAttribute("aria-hidden", "false");
  settingsToggle.setAttribute("aria-expanded", "true");
  settingsToggle.style.right = "20rem";
}

function closeSettings() {
  settingsSidebar.classList.add("translate-x-full");
  settingsSidebar.setAttribute("aria-hidden", "true");
  settingsToggle.setAttribute("aria-expanded", "false");
  settingsToggle.style.right = "0";
}

function toggleSettings() {
  if (settingsSidebar.classList.contains("translate-x-full")) {
    openSettings();
  } else {
    closeSettings();
  }
}

function getTheme(name) {
  for (var i = 0; i < themes.length; i++) {
    if (themes[i].name === name) {
      return themes[i];
    }
  }
  return themes[0];
}

function displayColors() {
  var cartona = "";

  for (var i = 0; i < themes.length; i++) {
    cartona += `
      <button type="button" class="color-option" data-theme-name="${themes[i].name}" aria-label="${themes[i].name}"
        style="width: 3rem; height: 3rem; border-radius: 50%; cursor: pointer; outline-offset: 3px; background: linear-gradient(135deg, ${themes[i].primary}, ${themes[i].secondary});">
      </button>
    `;
  }

  colorsGrid.innerHTML = cartona;
}

function applyTheme(name) {
  var theme = getTheme(name);
  currentTheme = theme.name;

  html.style.setProperty("--color-primary", theme.primary);
  html.style.setProperty("--color-secondary", theme.secondary);
  html.style.setProperty("--color-accent", theme.accent);

  var colorOptions = colorsGrid.querySelectorAll(".color-option");
  for (var i = 0; i < colorOptions.length; i++) {
    var isActive = colorOptions[i].getAttribute("data-theme-name") === theme.name;
    colorOptions[i].style.outline = isActive ? "2px solid " + theme.primary : "none";
    colorOptions[i].setAttribute("aria-pressed", isActive);
  }

  localStorage.setItem("themeColor", theme.name);
}

function applyFont(font) {
  currentFont = font;

  for (var i = 0; i < fonts.length; i++) {
    body.classList.remove("font-" + fonts[i]);
  }
  body.classList.add("font-" + font);

  for (var ft = 0; ft < fontOptions.length; ft++) {
    var isActive = fontOptions[ft].getAttribute("data-font") === font;
    fontOptions[ft].classList.toggle("active", isActive);
    fontOptions[ft].style.borderColor = isActive ? "var(--color-primary)" : "";
    fontOptions[ft].setAttribute("aria-checked", isActive);
  }

  localStorage.setItem("font", font);
}

function applyMode(mode) {
  currentMode = mode;
  html.classList.toggle("dark", mode === "dark");
  themeToggleBtn.setAttribute("aria-pressed", mode === "dark");
  localStorage.setItem("mode", mode);
}

function toggleMode() {
  if (currentMode === "dark") {
    applyMode("light");
  } else {
    applyMode("dark");
  }
}

function resetSettings() {
  applyTheme("purple");
  applyFont("tajawal");
  applyMode("dark");
}

function createErrorElement(element) {
  element.insertAdjacentHTML("afterend", '<p class="mt-2 text-sm text-red-500 hidden" role="alert"></p>');
}

function setFieldState(field, errorElement, isValid, message) {
  field.style.borderColor = isValid ? "#10b981" : "#ef4444";
  field.setAttribute("aria-invalid", !isValid);
  errorElement.textContent = isValid ? "" : message;
  errorElement.classList.toggle("hidden", isValid);
}

function clearFieldState(field, errorElement) {
  field.style.borderColor = "";
  field.removeAttribute("aria-invalid");
  errorElement.textContent = "";
  errorElement.classList.add("hidden");
}

function isContactInputValid(regex, input, message) {
  var value = input.value.trim();

  if (input === phoneInput) {
    value = value.replace(/[\s-]/g, "");

    if (value === "") {
      clearFieldState(input, input.nextElementSibling);
      return true;
    }
  }

  var isValid = regex.test(value);
  setFieldState(input, input.nextElementSibling, isValid, message);
  return isValid;
}

function isSelectValid(wrapper, message) {
  var isValid = Boolean(wrapper.dataset.value);
  setFieldState(wrapper.querySelector(".custom-select"), wrapper.nextElementSibling, isValid, message);
  return isValid;
}

function validateName() {
  return isContactInputValid(allRegex.regexName, nameInput, errorMessages.name);
}

function validateEmail() {
  return isContactInputValid(allRegex.regexEmail, emailInput, errorMessages.email);
}

function validatePhone() {
  return isContactInputValid(allRegex.regexPhone, phoneInput, errorMessages.phone);
}

function validateDetails() {
  return isContactInputValid(allRegex.regexDetails, detailsInput, errorMessages.details);
}

function validateForm() {
  var results = [
    validateName(),
    validateEmail(),
    validatePhone(),
    isSelectValid(projectTypeSelect, errorMessages.projectType),
    isSelectValid(budgetSelect, errorMessages.budget),
    validateDetails(),
  ];

  return !results.includes(false);
}

function resetValidation() {
  var inputs = [nameInput, emailInput, phoneInput, detailsInput];

  for (var i = 0; i < inputs.length; i++) {
    clearFieldState(inputs[i], inputs[i].nextElementSibling);
  }

  for (var j = 0; j < customSelects.length; j++) {
    clearFieldState(customSelects[j].querySelector(".custom-select"), customSelects[j].nextElementSibling);
  }
}

function closeSelect(wrapper) {
  wrapper.querySelector(".custom-options").classList.add("hidden");
  wrapper.querySelector(".custom-select").setAttribute("aria-expanded", "false");
  wrapper.querySelector(".fa-chevron-down").classList.remove("rotate-180");
}

function toggleSelect(wrapper) {
  var options = wrapper.querySelector(".custom-options");
  var isHidden = options.classList.contains("hidden");

  for (var i = 0; i < customSelects.length; i++) {
    closeSelect(customSelects[i]);
  }

  if (isHidden) {
    options.classList.remove("hidden");
    wrapper.querySelector(".custom-select").setAttribute("aria-expanded", "true");
    wrapper.querySelector(".fa-chevron-down").classList.add("rotate-180");
  }
}

function setupSelect(wrapper) {
  var select = wrapper.querySelector(".custom-select");
  var selectedText = wrapper.querySelector(".selected-text");
  var options = wrapper.querySelectorAll(".custom-option");
  var defaultText = selectedText.textContent.trim();

  select.addEventListener("click", function () {
    toggleSelect(wrapper);
  });

  select.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleSelect(wrapper);
    }
  });

  for (var i = 0; i < options.length; i++) {
    options[i].addEventListener("click", function () {
      wrapper.dataset.value = this.getAttribute("data-value");
      selectedText.textContent = wrapper.dataset.value;
      closeSelect(wrapper);
      isSelectValid(wrapper, "");
    });
  }

  contactForm.addEventListener("reset", function () {
    delete wrapper.dataset.value;
    selectedText.textContent = defaultText;
    closeSelect(wrapper);
  });
}

function showAlert(options) {
  var isDark = currentMode === "dark";

  Swal.fire({
    icon: options.icon,
    iconColor: options.iconColor,
    title: options.title,
    text: options.text,
    confirmButtonText: "حسناً",
    background: isDark ? "#1e293b" : "#ffffff",
    color: isDark ? "#ffffff" : "#0f172a",
    backdrop: "rgba(2, 6, 23, 0.8)",
    didOpen: function () {
      Swal.getContainer().style.backdropFilter = "blur(8px)";
      Swal.getPopup().style.fontFamily = getComputedStyle(body).fontFamily;
      Swal.getPopup().style.borderRadius = "1rem";
      Swal.getConfirmButton().style.background =
        "linear-gradient(to left, var(--color-primary), var(--color-secondary))";
    },
  });
}

function sendMessage(e) {
  e.preventDefault();

  if (!validateForm()) {
    showAlert({
      icon: "error",
      iconColor: "#ef4444",
      title: "في بيانات محتاجة تتظبط",
      text: "راجع الحقول المعلمة بالأحمر وحاول تاني.",
    });
    return;
  }

  showAlert({
    icon: "success",
    iconColor: "#10b981",
    title: "تم إرسال رسالتك بنجاح!",
    text: "شكراً لتواصلك. سأرد عليك في أقرب وقت ممكن.",
  });

  contactForm.reset();
}

displayColors();
applyTheme(currentTheme);
applyFont(currentFont);
applyMode(currentMode);

contactForm.noValidate = true;
createErrorElement(nameInput);
createErrorElement(emailInput);
createErrorElement(phoneInput);
createErrorElement(detailsInput);

for (var i = 0; i < fontOptions.length; i++) {
  fontOptions[i].addEventListener("click", function () {
    applyFont(this.getAttribute("data-font"));
  });
}

for (var i = 0; i < customSelects.length; i++) {
  createErrorElement(customSelects[i]);
  setupSelect(customSelects[i]);
}

colorsGrid.addEventListener("click", function (e) {
  var colorOption = e.target.closest(".color-option");
  if (colorOption) {
    applyTheme(colorOption.getAttribute("data-theme-name"));
  }
});

nameInput.addEventListener("input", validateName);
emailInput.addEventListener("input", validateEmail);
phoneInput.addEventListener("input", validatePhone);
detailsInput.addEventListener("input", validateDetails);

settingsToggle.addEventListener("click", toggleSettings);
closeSettingsBtn.addEventListener("click", closeSettings);
resetSettingsBtn.addEventListener("click", resetSettings);
themeToggleBtn.addEventListener("click", toggleMode);
contactForm.addEventListener("submit", sendMessage);
contactForm.addEventListener("reset", resetValidation);

document.addEventListener("click", function (e) {
  if (!settingsSidebar.contains(e.target) && !settingsToggle.contains(e.target)) {
    closeSettings();
  }

  for (var i = 0; i < customSelects.length; i++) {
    if (!customSelects[i].contains(e.target)) {
      closeSelect(customSelects[i]);
    }
  }
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeSettings();
  }
});