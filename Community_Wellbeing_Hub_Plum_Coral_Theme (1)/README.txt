COMMUNITY WELLBEING HUB — SUBMISSION PROJECT

This project contains a responsive multi-page community wellbeing website, event booking form, contact form, and separate administrator pages. It uses HTML, CSS, JavaScript and a Node.js server with SQLite for coursework demonstration.

PUBLIC PAGES
- index.html — Home
- services.html — Services
- events.html — Events (search and category filter)
- booking.html — Event booking form (saves to local SQLite via server)
- stories.html — Community stories
- contact.html — Contact form
- accessibility.html — Accessibility information, keyboard guidance and responsive layout notes

ADMIN PAGES
- admin.html — Admin overview and token entry
- admin-bookings.html — Saved event bookings
- admin-events.html — Events management information
- admin-services.html — Services management information
- admin-enquiries.html — Saved contact enquiries

LOCAL RUN
1. Install Node.js 22.5 or newer.
2. Open a terminal in this folder.
3. Run: npm start
4. Open http://localhost:3000
5. Set a private ADMIN_TOKEN before starting the server. In PowerShell, run: $env:ADMIN_TOKEN='your-own-long-private-token'; npm start
6. Open http://localhost:3000/admin.html and enter exactly the same token. The token is kept in this browser tab's session storage.
7. The admin pages send the token using the x-admin-token request header. The server checks it before returning booking or contact records.

SECURITY NOTE
- No real admin token is included in this ZIP. Create your own private token and never commit it to GitHub or share it in screenshots.
- Do not use the example placeholder as a real token. The server deliberately refuses access while the default placeholder is active.

IMPORTANT
- Booking and contact submissions are saved by the local Node server to data/wellbeing.db. They do not save when opened directly as file://.
- Admin bookings and enquiries require the private ADMIN_TOKEN. Never commit a real token to GitHub.
- Admin events/services pages are content-management guidance; edit the public events.html/services.html files to change the static content.
- SQLite on free hosting may be ephemeral. This is a coursework prototype, not production software.
- Verify event dates, venues, and contact details before submission or public use.


HCI, USABILITY AND ACCESSIBILITY NOTES
- Usability strengths to evaluate: consistent navigation, clear page hierarchy, visible booking actions, labelled forms and event search/filter controls.
- Potential limitations to evaluate: event details are sample content; there is no live availability calendar; admin events/services are guidance pages rather than live editors; saved data is local to the running server.
- Colour accessibility: do not rely on colour alone; labels and text communicate meaning. Test all text/background combinations with a contrast checker.
- Blind and low-vision access: semantic headings/regions, labelled form fields, visible keyboard focus, skip link and status announcements are included in the public prototype. Test with a real screen reader before claiming compatibility.
- Keyboard test: Tab, Shift+Tab, Enter, Space and Escape. The mobile navigation supports Escape.
- Reduced motion: the stylesheet respects the user's reduced-motion preference.
- Flexbox example: .header-inner uses display:flex, align-items:center, justify-content:space-between, gap and flex-wrap to align and wrap header items.
- The accessibility page documents intended support and known limitations. It is not a certification of WCAG conformance.
- For the assignment, report only tests you personally perform and real feedback you collect. Do not invent Lighthouse scores, participant results or accessibility claims.
