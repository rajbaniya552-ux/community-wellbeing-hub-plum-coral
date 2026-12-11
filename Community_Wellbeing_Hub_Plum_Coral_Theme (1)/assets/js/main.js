// The Wellbeing Hub: navigation, event filtering and live backend form submissions.
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-nav");
  // Identify the current page for assistive technology and visual navigation.
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.primary-nav a[href]').forEach(link => {
    if (link.getAttribute('href').split('?')[0] === currentPage) link.setAttribute('aria-current', 'page');
  });

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      nav.classList.toggle("nav-open", !isOpen);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        nav.classList.remove('nav-open');
        toggle.focus();
      }
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("nav-open");
    }));
  }

  const filter = document.querySelector("#event-filter");
  const search = document.querySelector("#event-search");
  const eventRows = [...document.querySelectorAll(".event-row")];
  const empty = document.querySelector("#empty-state");
  const eventCount = document.querySelector("#event-count");
  function updateEvents() {
    if (!eventRows.length) return;
    const category = filter ? filter.value : 'all';
    const term = search ? search.value.trim().toLocaleLowerCase() : '';
    let visible = 0;
    eventRows.forEach(row => {
      const categoryMatch = category === 'all' || row.dataset.category === category;
      const textMatch = !term || row.textContent.toLocaleLowerCase().includes(term);
      const show = categoryMatch && textMatch;
      row.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
    if (eventCount) eventCount.textContent = `Showing ${visible} of ${eventRows.length} events`;
  }
  if (filter) filter.addEventListener('change', updateEvents);
  if (search) search.addEventListener('input', updateEvents);
  updateEvents();

  // Preselect an event when a visitor follows a "Book a place" link.
  const eventChoice = document.querySelector("#event-choice");
  if (eventChoice) {
    const requested = new URLSearchParams(window.location.search).get("event");
    const map = {walk:"Neighbourhood morning walk", art:"Mindful art and tea", family:"Family games afternoon", movement:"Gentle movement for beginners"};
    if (requested && map[requested]) eventChoice.value = map[requested];
  }

  async function submitToApi(form, endpoint, output, successFallback) {
    if (!form.reportValidity()) return;
    const submit = form.querySelector('button[type="submit"]');
    const original = submit ? submit.innerHTML : '';
    if (submit) { submit.disabled = true; submit.textContent = 'Submitting…'; }
    output.hidden = false;
    output.textContent = 'Sending your information securely to the local demonstration server…';
    try {
      const payload = Object.fromEntries(new FormData(form).entries());
      if (!form.checkValidity()) return;
      const response = await fetch(endpoint, {
        method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Submission failed. Please try again.');
      output.textContent = result.message || successFallback;
      form.reset();
    } catch (error) {
      output.textContent = error.message.includes('Failed to fetch')
        ? 'The website server is not running. Start it with npm start (or node server.js), then reload this page.'
        : error.message;
    } finally {
      if (submit) { submit.disabled = false; submit.innerHTML = original; }
      output.focus();
    }
  }

  const bookingForm = document.querySelector('#booking-form');
  if (bookingForm) bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    submitToApi(bookingForm, '/api/bookings', document.querySelector('#booking-success'), 'Your booking has been saved.');
  });

  const contactForm = document.querySelector('#contact-form');
  if (contactForm) contactForm.addEventListener('submit', event => {
    event.preventDefault();
    submitToApi(contactForm, '/api/messages', document.querySelector('#contact-success'), 'Your message has been saved.');
  });
});
