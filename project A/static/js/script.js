document.addEventListener("DOMContentLoaded", () => {
    // 1. Mobile Navigation Toggle
    const navToggle = document.getElementById("navToggle");
    const navMenu = document.getElementById("navMenu");

    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navMenu.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navMenu.classList.remove("open");
                navToggle.setAttribute("aria-expanded", "false");
            });
        });
    }

    // 2. Helper: Menampilkan Alert di Bagian Atas Halaman
    function showAlert(message, type = "info") {
        const alertContainer = document.getElementById("alertContainer");
        if (!alertContainer) return;

        alertContainer.innerHTML = "";

        const alertBox = document.createElement("div");
        alertBox.className = `alert alert-${type}`;
        alertBox.setAttribute("role", "alert");

        const textSpan = document.createElement("span");
        textSpan.textContent = message;

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "alert-close";
        closeBtn.setAttribute("aria-label", "Tutup notifikasi");
        closeBtn.innerHTML = "&times;";
        closeBtn.addEventListener("click", () => alertBox.remove());

        alertBox.appendChild(textSpan);
        alertBox.appendChild(closeBtn);
        alertContainer.appendChild(alertBox);
    }

    // 3. Helper: Set & Clear Field Error
    function setFieldError(inputId, errorId, message) {
        const input = document.getElementById(inputId);
        const errorEl = document.getElementById(errorId);
        if (input) {
            input.classList.add("is-invalid");
            input.setAttribute("aria-invalid", "true");
        }
        if (errorEl) errorEl.textContent = message;
    }

    function clearFieldError(inputId, errorId) {
        const input = document.getElementById(inputId);
        const errorEl = document.getElementById(errorId);
        if (input) {
            input.classList.remove("is-invalid");
            input.removeAttribute("aria-invalid");
        }
        if (errorEl) errorEl.textContent = "";
    }

    function bindClearOnInput(pairs) {
        pairs.forEach(([inputId, errorId]) => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener("input", () => clearFieldError(inputId, errorId));
            }
        });
    }

    // 4. Show / Hide Password Toggle
    const passwordToggles = document.querySelectorAll(".password-toggle");
    passwordToggles.forEach((btn) => {
        btn.addEventListener("click", () => {
            const targetId = btn.getAttribute("data-target");
            const input = document.getElementById(targetId);
            if (!input) return;

            const isHidden = input.type === "password";
            input.type = isHidden ? "text" : "password";
            btn.textContent = isHidden ? "Sembunyikan" : "Lihat";
        });
    });

    // 5. Indikator Kekuatan Password (Halaman Register)
    const regPassword = document.getElementById("regPassword");
    const strengthBar = document.getElementById("passwordStrengthBar");
    const strengthText = document.getElementById("passwordStrengthText");

    if (regPassword && strengthBar && strengthText) {
        const levels = [
            { width: "0%", color: "#64748b", label: "Kekuatan password: -" },
            { width: "25%", color: "#ef4444", label: "Kekuatan password: Lemah" },
            { width: "55%", color: "#f59e0b", label: "Kekuatan password: Cukup" },
            { width: "80%", color: "#06b6d4", label: "Kekuatan password: Kuat" },
            { width: "100%", color: "#10b981", label: "Kekuatan password: Sangat Kuat" }
        ];

        regPassword.addEventListener("input", () => {
            const val = regPassword.value;
            if (!val) {
                strengthBar.style.width = levels[0].width;
                strengthText.textContent = levels[0].label;
                strengthText.style.color = levels[0].color;
                return;
            }

            let score = 0;
            if (val.length >= 8) score++;
            if (/[A-Z]/.test(val) && /[a-z]/.test(val)) score++;
            if (/\d/.test(val)) score++;
            if (/[^A-Za-z0-9]/.test(val)) score++;

            const current = levels[Math.max(1, score)];
            strengthBar.style.width = current.width;
            strengthBar.style.backgroundColor = current.color;
            strengthText.textContent = current.label;
            strengthText.style.color = current.color;
        });
    }

    // 6. Validasi Form Login (Terhubung ke Backend Flask)
    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        bindClearOnInput([
            ["loginIdentifier", "loginIdentifierError"],
            ["loginPassword", "loginPasswordError"]
        ]);

        loginForm.addEventListener("submit", (e) => {
            let valid = true;

            const identifierInput = document.getElementById("loginIdentifier");
            const passwordInput = document.getElementById("loginPassword");
            const identifier = identifierInput ? identifierInput.value.trim() : "";
            const password = passwordInput ? passwordInput.value : "";

            clearFieldError("loginIdentifier", "loginIdentifierError");
            clearFieldError("loginPassword", "loginPasswordError");

            if (!identifier) {
                setFieldError("loginIdentifier", "loginIdentifierError", "Username atau email wajib diisi.");
                valid = false;
            }

            if (!password) {
                setFieldError("loginPassword", "loginPasswordError", "Password wajib diisi.");
                valid = false;
            }

            if (!valid) {
                e.preventDefault();
            }
        });
    }

    // 7. Validasi Form Register (Terhubung ke Backend Flask)
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        bindClearOnInput([
            ["regUsername", "regUsernameError"],
            ["regEmail", "regEmailError"],
            ["regPassword", "regPasswordError"],
            ["regConfirmPassword", "regConfirmPasswordError"]
        ]);

        registerForm.addEventListener("submit", (e) => {
            let valid = true;

            const usernameInput = document.getElementById("regUsername");
            const emailInput = document.getElementById("regEmail");
            const passwordInput = document.getElementById("regPassword");
            const confirmInput = document.getElementById("regConfirmPassword");

            const username = usernameInput ? usernameInput.value.trim() : "";
            const email = emailInput ? emailInput.value.trim() : "";
            const password = passwordInput ? passwordInput.value : "";
            const confirmPassword = confirmInput ? confirmInput.value : "";

            clearFieldError("regUsername", "regUsernameError");
            clearFieldError("regEmail", "regEmailError");
            clearFieldError("regPassword", "regPasswordError");
            clearFieldError("regConfirmPassword", "regConfirmPasswordError");

            if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
                setFieldError(
                    "regUsername",
                    "regUsernameError",
                    "Username harus 3–20 karakter (huruf, angka, atau garis bawah)."
                );
                valid = false;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setFieldError("regEmail", "regEmailError", "Masukkan format alamat email yang valid.");
                valid = false;
            }

            if (password.length < 8) {
                setFieldError("regPassword", "regPasswordError", "Password minimal 8 karakter.");
                valid = false;
            }

            if (confirmPassword !== password || !confirmPassword) {
                setFieldError("regConfirmPassword", "regConfirmPasswordError", "Konfirmasi password tidak cocok.");
                valid = false;
            }

            if (!valid) {
                e.preventDefault();
            }
        });
    }

    // 8. Filter Kategori & Aksi Modul di Dashboard
    const filterButtons = document.querySelectorAll(".filter-btn");
    const moduleCards = document.querySelectorAll(".module-card");

    if (filterButtons.length > 0 && moduleCards.length > 0) {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                filterButtons.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");

                const category = btn.getAttribute("data-filter");

                moduleCards.forEach((card) => {
                    const cardCategory = card.getAttribute("data-category");
                    const shouldShow = category === "all" || cardCategory === category;
                    card.classList.toggle("hidden", !shouldShow);
                });
            });
        });
    }

    const launchButtons = document.querySelectorAll(".lab-launch-btn");
    launchButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const labName = btn.getAttribute("data-lab") || "Modul Lab";
            showAlert(
                `${labName} — Halaman praktik dan endpoint kerentanan akan diaktifkan pada tahap berikutnya.`,
                "warning"
            );
        });
    });
});