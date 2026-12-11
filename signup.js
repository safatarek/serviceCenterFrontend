const signupForm = document.getElementById("signupForm");

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault(); //stops the page from reloading

  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value; // passwords are never trimmed
  const role = document.getElementById("role").value;
  const centerName = document.getElementById("centerName").value.trim();
  const address = document.getElementById("address").value.trim();
  const phone = document.getElementById("phone").value.trim();

  const usernameError = document.getElementById("usernameError");
  const emailError = document.getElementById("emailError");
  const passwordError = document.getElementById("passwordError");
  const centerError = document.getElementById("centerError");
  let isValid = true;

  if (username.length < 2) {
    usernameError.innerText = "Username must be at least 2 characters";
    isValid = false;
  } else {
    usernameError.innerText = "";
  }

  // ensures that the email looks like name@site.com
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    emailError.innerText = "Please enter a valid email";
    isValid = false;
  } else {
    emailError.innerText = "";
  }

  // same rule as the backend 8+ characters, lowercase, uppercase, number and symbol
  const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  if (!strongPassword.test(password)) {
    passwordError.innerText = "Use 8+ characters with an uppercase, a lowercase, a number and a symbol";
    isValid = false;
  } else {
    passwordError.innerText = "";
  }

  // centers must also fill in their center details
  if (role === "serviceCenter" && (!centerName || !address || !phone)) {
    centerError.innerText = "Please fill in the center name, address and phone number";
    isValid = false;
  } else {
    centerError.innerText = "";
  }

  if (!isValid) return;

  try {
    const response = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", //handles cookies, login token is stored in cookie jwt
      body: JSON.stringify({ username, email, password, role, centerName, address, phone })
    });

    const reply = await response.json().catch(() => ({})); // if the reply is not JSON, use an empty object instead to avoid crashing

    if (response.ok) {
      // the backend already logged the new user in and saved token in cookie
      window.location.href = "home.html";
    } else {
      passwordError.innerText = reply.message || "Signup failed";
    }
  } catch (error) {
    console.error("Request failed:", error);
    passwordError.innerText = "Cannot reach the server. Check backend connection.";
  }
});
