// gets approved centers from backend and is shown as cards
async function loadCenters() {
  const list = document.getElementById("centersList");
  list.innerHTML = '<p class="message">Loading...</p>';

  try {
    const response = await fetch(`${API}/service-centers`, {
      method: "GET",
      credentials: "include"
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Error, could not load service centers");
    }

    const centers = result.data;

    if (!centers || centers.length === 0) {
      list.innerHTML = '<p class="message">No service centers yet.</p>';
      return;
    }

    list.innerHTML = "";

    centers.forEach(center => {
      const card = document.createElement("div");
      card.className = "center-card";
      card.innerHTML = `
        <h3>${esc(center.NAME)}</h3>
        <p><strong>Address:</strong> ${esc(center.ADDRESS)}</p>
        <p><strong>Phone:</strong> ${esc(center.PHONE)}</p>
        <p class="rating">&#9733; ${esc(center.RATING)} / 5</p>
        <p class="reviews">${esc(center.REVIEWCOUNT)} review(s)</p>
        <button onclick="showReviews(${center.ID})">Show Reviews</button>
        <div id="reviewsBox${center.ID}"></div>
      `;
      list.appendChild(card);
    });

  } catch (error) {
    console.error("ERROR loadCenters failed:", error);
    // TypeError means the request didnt even reach the server
    if (error instanceof TypeError) {
      list.innerHTML = '<p class="error">Cannot reach the server. Check backend connection.</p>';
    } else {
      list.innerHTML = `<p class="error">${esc(error.message)}</p>`;
    }
  }
}

async function showReviews(centerId) { //shows the reviews of one center
  const box = document.getElementById("reviewsBox" + centerId);
  const response = await fetch(`${API}/reviews?centerId=${centerId}`, { credentials: "include" });
  const result = await response.json();

  if (result.data.length === 0) {
    box.innerHTML = "<p>No reviews yet.</p>";
    return;
  }

  box.innerHTML = "";
  result.data.forEach(review => {
    const p = document.createElement("p");
    p.innerHTML = `<strong>${esc(review.USERNAME)}</strong> (${esc(review.RATING)}/5): ${esc(review.REVIEWTEXT)}`;
    box.appendChild(p);
  });
}
loadCenters();
