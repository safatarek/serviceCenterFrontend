// backend runs on port 5000. 
const host = window.location.hostname || '127.0.0.1';

let API = "";
if (host === "127.0.0.1" || host === "localhost") {
  API = `http://${host}:5000`; // locally
} else {
  API = "https://servicecenterbackend-production-de480f44.up.railway.app"; // on Railway
}

// makes text safe before putting it inside innerHTML (stops XSS)
function esc(text) {
  const box = document.createElement('div');
  box.textContent = text ?? '';
  return box.innerHTML;
}
