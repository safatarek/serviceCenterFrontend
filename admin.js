async function getPending() {
  const list = document.getElementById("pendingList");
  list.innerHTML = '<p class="message">Loading...</p>';

  try {
    const response = await fetch(`${API}/users/pending-service-centers`, {
      method: "GET",
      credentials: "include"
    });

    if (response.status === 401 || response.status === 403) { //401 no login 403 not an admin
      list.innerHTML = '<p class="message">Admins only. Please <a href="login.html">log in</a> as an admin.</p>';
      return;
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "ERROR Loading pending centers failed.");
    }

    const centers = result.data;

    if (!centers || centers.length === 0) {
      list.innerHTML = '<p class="message">No centers.</p>';
      return;
    }

    list.innerHTML = "";

    centers.forEach(center => {
      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(center.centerName)}</h3>
        <p><strong>Owner:</strong> ${esc(center.username)} (${esc(center.email)})</p>
        <p><strong>Address:</strong> ${esc(center.address)}</p>
        <p><strong>Phone:</strong> ${esc(center.phone)}</p>
        <button onclick="approveCenter(${center.userId})">Approve</button>
      `;
      list.appendChild(card);
    });

  } catch (error) {
    console.error("getPending failed:", error);
    if (error instanceof TypeError) {
      list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
    } else {
      list.innerHTML = `<p class="error">${esc(error.message)}</p>`;
    }
  }
}

async function approveCenter(userId) { //approves a center and updtes
  const adminMessage = document.getElementById("adminMessage");

  try {
    const response = await fetch(`${API}/users/${userId}/approve`, {
      method: "PUT",
      credentials: "include"
    });

    const reply = await response.json().catch(() => ({})); // if the reply is not JSON use an empty object to avoid crashing

    if (response.ok) {
      adminMessage.innerText = "Service center approved.";
      getPending();
      getUsers(); // the owner's role changed  refresh
    } else {
      adminMessage.innerText = reply.message || "Service center not approved.";
    }
  } catch (error) {
    console.error("approveCenter failed:", error);
    adminMessage.innerText = "Cannot reach the server. Check backend connection.";
  }
}

async function getUsers() { // users and a button to change roles
  const list = document.getElementById("usersList");
  list.innerHTML = '<p class="message">Loading...</p>';

  try {
    const response = await fetch(`${API}/users`, {
      method: "GET",
      credentials: "include"
    });

    if (response.status === 401 || response.status === 403) {
      list.innerHTML = "";
      return;
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not load users");
    }

    list.innerHTML = "";

    result.data.forEach(user => {
      let button = "";
      if (user.ROLE === "user") { //depending on role
        button = `<button onclick="changeRole(${user.ID}, 'admin')">Update to Admin</button>`;
      } else if (user.ROLE === "admin") {
        button = `<button onclick="changeRole(${user.ID}, 'user')">Update to Customer</button>`;
      } else {
        button = '<p class="reviews">Service center roles cant be edited</p>';
      }

      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(user.USERNAME)}</h3>
        <p><strong>Email:</strong> ${esc(user.EMAIL)}</p>
        <p><strong>Role:</strong> ${esc(user.ROLE)}</p>
        ${button}
      `;
      list.appendChild(card);
    });

  } catch (error) {
    console.error("getUsers failed:", error);
    if (error instanceof TypeError) {
      list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
    } else {
      list.innerHTML = `<p class="error">${esc(error.message)}</p>`;
    }
  }
}

async function changeRole(userId, newRole) {
  const adminMessage = document.getElementById("adminMessage");

  try {
    const response = await fetch(`${API}/users/${userId}/role`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ role: newRole })
    });

    const reply = await response.json().catch(() => ({}));

    if (response.ok) {
      adminMessage.innerText = "Role updated.";
      getUsers();
    } else {
      // e.g. "You cannot change your own role"
      adminMessage.innerText = reply.message || "Cant change own role.";
    }
  } catch (error) {
    console.error("changeRole failed:", error);
    adminMessage.innerText = "Cannot reach the server. Check backend connection.";
  }
}

getPending();
getUsers();
