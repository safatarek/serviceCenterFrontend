# GarageCompass – Frontend

GarageCompass is a service center marketplace that lets customers look through and compare different car service centers. They can check all the services listed by centers that are approved by the admin to ensure quality. It is also available to book appointments that are available, and after the appointment is completed they have the option to leave a rating and reviews. The admin has full access to either accept or deny centers, and the centers sign up and add all its details.


This is the frontend's repository. The languages used are HTML, CSS and JavaScript that can talk to the GarageCompass backend REST API.

Hposted link: https://servicecenterfrontend-production.up.railway.app

## Pages

Home index.html and script.js: approved centers with ratings and reviews.
Sign up signup.html and signup.js: register an account.
Log in login.html and login.js: login page.
Account home.html and home.js: shows differently depending on the role that logged in.
Admin admin.html and admin.js: approves centers and can change user roles.
My Center center.html and center.js: a service center manages center's details.
Book a Service customer.html and customer.js: a customer can book appointments, track it bookings, and leave reviews and ratings.

Shared files:
config.js is the backend (API) address and the esc() function that shows user text safely.
style.css is the website's design.

## Running it locally

1. Start the server by node server.js in GarageCompass backend terminal, and it should run on `http://127.0.0.1:5000`.
2. Open the folder in VS Code.
3. Right-click index.html and choose Open with Live Server. It opens at `http://127.0.0.1:5500`.

Open the site at `127.0.0.1:5500` (not localhost), because the backend only accepts requests from there.

## How the API address is chosen

config.js checks where is the site running:
On `127.0.0.1` or localhost it uses the local backend `http://127.0.0.1:5000`. Otherwise it uses the hosted backend on Railway. The same code works on a laptop and online.

## Hosting
The website is hosted on Railway on the three servcies: backend, frontend, and the database. It deploys and pushes to automatically.
https://servicecenterbackend-production-de480f44.up.railway.app


## Technologies

- HTML, CSS and JavaScript.
- fetch() with credentials: "include" in order for the login cookie is sent with each request.
- Hosted on Railway as a static site.
