const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault(); // stop the page from reloading

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value; // passwords are never trimmed

  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");
  let isValid = true;

  if (!email.includes("@")) {
    emailError.innerText = "Please enter a valid email";
    isValid = false;
  } else {
    emailError.innerText = "";
  }

  if (password === "") {
    passwordError.innerText = "Please enter your password";
    isValid = false;
  } else {
    passwordError.innerText = "";
  }

  if (!isValid) return;

  try {
    const response = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", //handles cookies, login token is stored in cookie jwt
      body: JSON.stringify({ email, password })
    });

    const reply = await response.json().catch(() => ({})); // if the reply is not JSON, use an empty object instead to avoid crashing

    if (response.ok) {
      window.location.href = "home.html"; //the backend already logged the new user in and saved token in cookie
    } else {
      passwordError.innerText = reply.message || "Login failed";
    }
  } catch (error) {
    console.error("Request failed:", error);
    passwordError.innerText = "Cannot reach the server. Check backend connection.";
  }
});
