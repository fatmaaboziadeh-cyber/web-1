
(function () {
  /* =====================================
     1. الوضع الليلي والنهاري
  ===================================== */

  const THEME_KEY = "theme";
  const themeToggle = document.getElementById("themeToggle");

  const CHECK_ICON = `
    <svg class="icon" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  `;

  function applyTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);

    if (themeToggle) {
      themeToggle.textContent = isDark
        ? "الوضع النهاري"
        : "الوضع الليلي";
    }
  }

  let isDark = false;

  try {
    isDark = localStorage.getItem(THEME_KEY) === "dark";
  } catch (err) {
    isDark = false;
  }

  applyTheme(isDark);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      isDark = !isDark;

      applyTheme(isDark);

      try {
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
      } catch (err) {
        // تجاهل أخطاء التخزين
      }
    });
  }

  /* =====================================
     2. نموذج التواصل وحفظ الرسائل
  ===================================== */

  const contactForm = document.getElementById("contactForm");
  const formMessage = document.getElementById("formMessage");
  const MESSAGES_KEY = "messages";

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const subject = document.getElementById("contactSubject").value.trim();
      const message = document.getElementById("contactMessage").value.trim();

      if (!name || !email || !subject || !message) {
        contactForm.reportValidity();
        return;
      }

      let messages = [];

      try {
        const saved = JSON.parse(localStorage.getItem(MESSAGES_KEY));

        if (Array.isArray(saved)) {
          messages = saved;
        }
      } catch (err) {
        messages = [];
      }

      const newMessage = {
        id: "MSG-" + Date.now(),
        name: name,
        email: email,
        subject: subject,
        message: message,
        date: new Date().toLocaleString("ar")
      };

      messages.push(newMessage);

      try {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
      } catch (err) {
        // تجاهل أخطاء التخزين
      }

      formMessage.innerHTML = `${CHECK_ICON} <span></span>`;

      formMessage.querySelector("span").textContent =
        `شكراً لك يا ${name}! تم استلام رسالتك بنجاح وسنتواصل معك قريباً.`;

      formMessage.classList.add("show");

      contactForm.reset();
    });
  }
})();
