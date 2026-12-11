const message = document.getElementById("customerMessage");

async function getSlots() { //free slots
  const list = document.getElementById("slotsList");

  try {
    const response = await fetch(`${API}/slots`, { credentials: "include" });
    const result = await response.json();
    const slots = result.data;

    if (slots.length === 0) {
      list.innerHTML = '<p class="message">Sorry, no slots are available right now.</p>';
      return;
    }

    list.innerHTML = "";

    slots.forEach(slot => {
      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(slot.SERVICENAME)}</h3>
        <p><strong>Center:</strong> ${esc(slot.CENTERNAME)}</p>
        <p class="rating">${esc(slot.PRICE)} EGP</p>
        <p><strong>Date:</strong> ${esc(new Date(slot.SLOTDATE).toLocaleDateString())}</p>
        <p><strong>Time:</strong> ${esc(slot.STARTTIME)} - ${esc(slot.ENDTIME)}</p>
        <button onclick="bookSlot(${slot.ID})">Book</button>
      `;
      list.appendChild(card);
    });
  } catch (error) {
    console.error("getSlots failed:", error);
    list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
  }
}

async function bookSlot(slotId) {//book by the form BY ID
  const vehicleBrand = document.getElementById("vehicleBrand").value.trim();
  const vehicleModel = document.getElementById("vehicleModel").value.trim();
  const contactName = document.getElementById("contactName").value.trim();
  const contactPhone = document.getElementById("contactPhone").value.trim();

  if (!vehicleBrand || !vehicleModel || !contactName || !contactPhone) {
    message.innerText = "Fill in your car details.";
    return;
  }

  try {
    const response = await fetch(`${API}/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ slotId, vehicleBrand, vehicleModel, contactName, contactPhone })
    });
    const reply = await response.json().catch(() => ({}));

    if (response.ok) {
      message.innerText = "Booked! Please wait for the centers reply.";
      getSlots(); // slot no longer av
      getMyBookings(); // new booking is shown
    } else if (response.status === 401) {
      message.innerText = "Please log in as a customer to book.";
    } else {
      message.innerText = reply.message || "Slot not available.";
    }
  } catch (error) {
    message.innerText = "Cannot reach the server. Check backend connection.";
  }
}

async function getMyBookings() {
  const list = document.getElementById("myBookingsList");

  try {
    const response = await fetch(`${API}/bookings`, { credentials: "include" });

    if (!response.ok) {
      list.innerHTML = '<p class="message">Login <a href="login.html">here </a> to see your booking.</p>';
      return;
    }

    const result = await response.json();
    const bookings = result.data;

    if (bookings.length === 0) {
      list.innerHTML = '<p class="message">No bookings yet.</p>';
      return;
    }

    list.innerHTML = "";

    bookings.forEach(booking => {
      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(booking.SERVICENAME)}</h3>
        <p><strong>Center:</strong> ${esc(booking.CENTERNAME)}</p>
        <p><strong>Date:</strong> ${esc(new Date(booking.SLOTDATE).toLocaleDateString())}</p>
        <p><strong>Time:</strong> ${esc(booking.STARTTIME)} - ${esc(booking.ENDTIME)}</p>
        <p><strong>Car:</strong> ${esc(booking.VEHICLEBRAND)} ${esc(booking.VEHICLEMODEL)}</p>
        <p class="rating">${esc(booking.STATUS)}</p>
      `;
      list.appendChild(card);
    });
  } catch (error) {
    console.error("getMyBookings failed:", error);
    list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
  }
}

async function getCenterOptions() { //center dropdown in the review form
  const select = document.getElementById("reviewCenter");
  const response = await fetch(`${API}/service-centers`, { credentials: "include" });
  const result = await response.json();

  result.data.forEach(center => {
    const option = document.createElement("option");
    option.value = center.ID;
    option.textContent = center.NAME;
    select.appendChild(option);
  });
}

document.getElementById("reviewForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const response = await fetch(`${API}/reviews`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      centerId: document.getElementById("reviewCenter").value,
      rating: Number(document.getElementById("rating").value),
      reviewText: document.getElementById("reviewText").value
    })
  });
  const reply = await response.json();
  document.getElementById("reviewError").innerText = reply.message;
});

getSlots();
getMyBookings();
getCenterOptions();
