const BASE_URL = "http://localhost:5000";

let accessToken = null;
let refreshTokenValue = null;

/* -------------------- UI HELPERS -------------------- */
function showTab(tabName) {
  document
    .querySelectorAll(".tab-content")
    .forEach((t) => t.classList.remove("active"));
  document
    .querySelectorAll(".tab-btn")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById(`${tabName}Tab`).classList.add("active");
  if (tabName === "login")
    document.querySelectorAll(".tab-btn")[0].classList.add("active");
  else document.querySelectorAll(".tab-btn")[1].classList.add("active");
}

function showMessage(message, type) {
  const messageDiv = document.getElementById("message");
  if (!messageDiv) return;
  messageDiv.textContent = message;
  messageDiv.className = `message ${type}`;
  messageDiv.style.display = "block";
  setTimeout(() => (messageDiv.style.display = "none"), 3000);
}

/* -------------------- EVENTS -------------------- */
document.addEventListener("DOMContentLoaded", () => {
  const signupForm = document.getElementById("signupForm");
  const loginForm = document.getElementById("loginForm");

  /* -------------------- SIGNUP -------------------- */
  if (signupForm) {
    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("signupEmail").value.trim();
      const password = document.getElementById("signupPassword").value;
      const confirmPassword = document.getElementById("signupConfirm").value;

      if (password !== confirmPassword)
        return showMessage("Passwords do not match", "error");
      if (password.length < 6)
        return showMessage("Password must be at least 6 characters", "error");

      try {
        const response = await fetch(`${BASE_URL}/api/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (response.ok) {
          showMessage("Registration successful! Please login.", "success");
          signupForm.reset();
          showTab("login");
        } else {
          showMessage(data.error || "Signup failed", "error");
        }
      } catch (err) {
        showMessage("Error: " + err.message, "error");
      }
    });
  }

  /* -------------------- LOGIN -------------------- */
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      try {
        const response = await fetch(`${BASE_URL}/api/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (response.ok) {
          accessToken = data.access_token;
          refreshTokenValue = data.refresh_token;

          document.getElementById("authSection").style.display = "none";
          document.getElementById("dashboardSection").style.display = "block";

          document.getElementById("userEmail").textContent = data.user;
          document.getElementById("accessTokenDisplay").textContent =
            accessToken.substring(0, 50) + "...";
          document.getElementById("refreshTokenDisplay").textContent =
            refreshTokenValue.substring(0, 50) + "...";

          showMessage("Login successful!", "success");
        } else {
          showMessage(data.error || "Login failed", "error");
        }
      } catch (err) {
        showMessage("Error: " + err.message, "error");
      }
    });
  }
});

/* -------------------- PROTECTED ROUTE -------------------- */
async function testProtectedRoute() {
  try {
    const response = await fetch(`${BASE_URL}/api/protected`, {
      method: "GET",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await response.json();
    const responseArea = document.getElementById("responseArea");
    if (responseArea) {
      responseArea.style.display = "block";
      responseArea.innerHTML = `<h3>Protected Route Response:</h3><pre>${JSON.stringify(data, null, 2)}</pre>`;
    }
    showMessage(
      response.ok ? "Access granted!" : "Access denied: " + data.error,
      response.ok ? "success" : "error",
    );
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  }
}

/* -------------------- REFRESH TOKEN -------------------- */
async function refreshToken() {
  try {
    const response = await fetch(`${BASE_URL}/api/refresh`, {
      method: "POST",
      headers: { Authorization: `Bearer ${refreshTokenValue}` },
    });
    const data = await response.json();
    if (response.ok) {
      accessToken = data.access_token;
      document.getElementById("accessTokenDisplay").textContent =
        accessToken.substring(0, 50) + "...";
      showMessage("Token refreshed successfully!", "success");
    } else {
      showMessage("Failed to refresh token", "error");
    }
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  }
}

/* -------------------- LOGOUT -------------------- */
async function logout() {
  try {
    const response = await fetch(`${BASE_URL}/api/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (response.ok) {
      accessToken = null;
      refreshTokenValue = null;

      document.getElementById("authSection").style.display = "block";
      document.getElementById("dashboardSection").style.display = "none";
      document.getElementById("loginForm").reset();
      const responseArea = document.getElementById("responseArea");
      if (responseArea) responseArea.style.display = "none";

      showMessage("Logged out successfully!", "success");
    }
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  }
}
