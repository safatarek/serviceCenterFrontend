const greeting = document.getElementById("greeting");
const details = document.getElementById("details");
const logoutButton = document.getElementById("logoutButton");

// asks the backend who is logged in ( login cookie is sent automatically)
async function showAccount() {
  try {
    const response = await fetch(`${API}/auth/me`, {
      method: "GET",
      credentials: "include"
    });

    if (response.status === 401) { // 401 means nobody is logged in, so send them to the login page
      window.location.href = "login.html";
      return;
    }

    const result = await response.json();
    greeting.textContent = "Hello, " + result.user.USERNAME;
    details.textContent = result.user.EMAIL + " | role: " + result.user.ROLE;
    logoutButton.style.display = "inline-block";

    if (result.user.ROLE === "admin") { //buttons for each role
      document.getElementById("adminButton").style.display = "inline-block";
    } else if (result.user.ROLE === "serviceCenter") {
      document.getElementById("centerButton").style.display = "inline-block";
    } else if (result.user.ROLE === "user") {
      document.getElementById("customerButton").style.display = "inline-block";
    }
  } catch (error) {
    greeting.textContent = "Cannot reach the server";
  }
}

logoutButton.addEventListener("click", async () => {
  await fetch(`${API}/auth/logout`, { method: "POST", credentials: "include" });
  window.location.href = "login.html"; // back to login page after logging out
});

showAccount();
