const message = document.getElementById("centerMessage");

async function getMyServices() {
  const list = document.getElementById("servicesList");

  try {
    const centerResponse = await fetch(`${API}/service-centers/mine`, { credentials: "include" }); //which center is logged inaslan

    if (!centerResponse.ok) {
      list.innerHTML = '<p class="message">Approved service centers only. Login <a href="login.html">here</a>.</p>';
      return;
    }

    const centerResult = await centerResponse.json();
    const center = centerResult.data;

    document.getElementById("detailName").value = center.NAME; //details form
    document.getElementById("detailAddress").value = center.ADDRESS;
    document.getElementById("detailPhone").value = center.PHONE;

    const response = await fetch(`${API}/services?centerId=${center.ID}`, { credentials: "include" });//specific center
    const result = await response.json();
    const services = result.data;

    if (services.length === 0) {
      list.innerHTML = '<p class="message">No services available.</p>';
      return;
    }

    list.innerHTML = "";

    services.forEach(service => {
      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(service.NAME)}</h3>
        <p><strong>Service ID:</strong> ${esc(service.ID)}</p>
        <p>${esc(service.DESCRIPTION)}</p>
        <p class="rating">${esc(service.PRICE)} EGP</p>
        <button onclick="deleteService(${service.ID})">Delete</button>
      `;
      list.appendChild(card);
    });
  } catch (error) {
    console.error("getMyServices failed:", error);
    list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
  }
}

async function getBookings() { //gets bookings
  const list = document.getElementById("bookingsList");

  try {
    const response = await fetch(`${API}/bookings`, { credentials: "include" });

    if (!response.ok) {
      list.innerHTML = "";
      return;
    }

    const result = await response.json();
    const bookings = result.data;

    if (bookings.length === 0) {
      list.innerHTML = '<p class="message">No bookings.</p>';
      return;
    }

    list.innerHTML = "";

    bookings.forEach(booking => { //shows buttons based on the booking
      let buttons = "";
      if (booking.STATUS === "Pending") {
        buttons = `<button onclick="updateStatus(${booking.ID}, 'Accepted')">Accept</button>
                   <button onclick="updateStatus(${booking.ID}, 'Rejected')">Reject</button>`;
      } else if (booking.STATUS === "Accepted") {
        buttons = `<button onclick="updateStatus(${booking.ID}, 'Completed')">Completed!</button>`;
      }

      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(booking.SERVICENAME)}</h3>
        <p><strong>Date:</strong> ${esc(new Date(booking.SLOTDATE).toLocaleDateString())}</p>
        <p><strong>Time:</strong> ${esc(booking.STARTTIME)} - ${esc(booking.ENDTIME)}</p>
        <p><strong>Car:</strong> ${esc(booking.VEHICLEBRAND)} ${esc(booking.VEHICLEMODEL)}</p>
        <p><strong>Contact:</strong> ${esc(booking.CONTACTNAME)} (${esc(booking.CONTACTPHONE)})</p>
        <p class="rating">${esc(booking.STATUS)}</p>
        ${buttons}
      `;
      list.appendChild(card);
    });
  } catch (error) {
    console.error("getBookings failed:", error);
    list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
  }
}


document.getElementById("serviceForm").addEventListener("submit", async (e) => { //add service
  e.preventDefault();

  const name = document.getElementById("serviceName").value.trim();
  const description = document.getElementById("description").value.trim();
  const price = document.getElementById("price").value;

  try {
    const response = await fetch(`${API}/services`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, description, price })
    });
    const reply = await response.json();

    if (response.ok) {
      message.innerText = "Service added.";
      e.target.reset(); // empty it
      getMyServices();
    } else {
      message.innerText = reply.message || "Could not add service";
    }
  } catch (error) {
    message.innerText = "Cannot reach the server. Check backend connection.";
  }
});

document.getElementById("slotForm").addEventListener("submit", async (e) => { //add sloy
  e.preventDefault();

  const serviceId = document.getElementById("serviceId").value;
  const date = document.getElementById("date").value;
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;

  try {
    const response = await fetch(`${API}/slots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ serviceId, date, startTime, endTime })
    });
    const reply = await response.json();

    if (response.ok) {
      message.innerText = "Slot added. Customers can now book it.";
      e.target.reset(); // empty it
      getMySlots();
    } else {
      message.innerText = reply.message || "Could not add the slot";
    }
  } catch (error) {
    message.innerText = "Cannot reach the server. Check backend connection.";
  }
});

// manage bookings
async function updateStatus(bookingId, status) {
  try {
    const response = await fetch(`${API}/bookings/${bookingId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status })
    });
    const reply = await response.json();

    if (response.ok) {
      message.innerText = "Booking marked as " + status + ".";
      getBookings();
    } else {
      message.innerText = reply.message || "Could not update";
    }
  } catch (error) {
    message.innerText = "Cannot reach the server. Check backend connection.";
  }
}

document.getElementById("detailsForm").addEventListener("submit", async (e) => {//center details
  e.preventDefault();

  const response = await fetch(`${API}/service-centers/mine`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      name: document.getElementById("detailName").value,
      address: document.getElementById("detailAddress").value,
      phone: document.getElementById("detailPhone").value
    })
  });
  const reply = await response.json();
  message.innerText = reply.message;
});

document.getElementById("editServiceForm").addEventListener("submit", async (e) => { //edit service
  e.preventDefault();

  const serviceId = document.getElementById("editServiceId").value;
  const response = await fetch(`${API}/services/${serviceId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      name: document.getElementById("editName").value,
      description: document.getElementById("editDescription").value,
      price: document.getElementById("editPrice").value
    })
  });
  const reply = await response.json();
  message.innerText = reply.message;
  getMyServices();
});

async function deleteService(serviceId) { //delete service
  const response = await fetch(`${API}/services/${serviceId}`, { method: "DELETE", credentials: "include" });
  const reply = await response.json();
  message.innerText = reply.message;
  getMyServices();
}

async function getMySlots() {
  const list = document.getElementById("mySlotsList");
  const response = await fetch(`${API}/slots/mine`, { credentials: "include" });
  const result = await response.json();

  list.innerHTML = "";
  result.data.forEach(slot => {
    let status = "Booked";
    if (slot.AVAILABLE) {
      status = "Free";
    }

    const card = document.createElement("div");
    card.className = "center-card";
    card.innerHTML = `
      <h3>${esc(slot.SERVICENAME)}</h3>
      <p><strong>Date:</strong> ${esc(new Date(slot.SLOTDATE).toLocaleDateString())}</p>
      <p><strong>Time:</strong> ${esc(slot.STARTTIME)} - ${esc(slot.ENDTIME)}</p>
      <p class="rating">${status}</p>
      <button onclick="deleteSlot(${slot.ID})">Delete</button>
    `;
    list.appendChild(card);
  });
}

async function deleteSlot(slotId) { //delete slot, backend doesnt allow if it has a booking
  const response = await fetch(`${API}/slots/${slotId}`, { method: "DELETE", credentials: "include" });
  const reply = await response.json();
  message.innerText = reply.message;
  getMySlots();
}


getMyServices();
getBookings();
getMySlots();
