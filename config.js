// backend runs on port 5000. 
const API = `http://${window.location.hostname || '127.0.0.1'}:5000`;

// makes text safe before putting it inside innerHTML (stops XSS)
function esc(text) {
  const box = document.createElement('div');
  box.textContent = text ?? '';
  return box.innerHTML;
}
