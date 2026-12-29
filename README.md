# EventSphere

EventSphere is a responsive event discovery website where visitors can browse upcoming events, search by keyword, filter by category and city, open event details and complete a validated registration form.

**Developer:** Muzammil Ahmed  
**Role:** Frontend Developer Intern

## Features

- Home page with hero search, category browsing and featured events
- Ten sample events across Music, Tech, Sports, Workshop, Food and Education
- Keyword search across event title, category, city, venue, organizer and description
- Category, city and month filters
- Sorting by date, price and seats remaining
- Clear empty state when no event matches
- Event detail view with date, time, venue, organizer, price and availability
- Registration form with field level validation for name, email and phone
- Success message after a valid registration
- Responsive desktop and mobile layout with a mobile navigation menu
- Consistent navigation, colors, spacing and typography across every view

## Technology

- HTML5 for page structure
- CSS3 for layout, responsive design and visual styling
- Vanilla JavaScript for rendering, routing, search, filtering, sorting and form validation

## Prerequisites and dependencies

- A modern web browser such as Chrome, Edge, Firefox or Safari
- No package installation is required
- No environment variables or configuration files are required
- Python 3 is optional and only needed for the local server method below

## Project structure

```text
eventsphere/
  index.html
  css/
    styles.css
  js/
    data.js
    app.js
  assets/
    events/
  screenshots/
    home-desktop.png
    events-desktop.png
    event-detail.png
    registration.png
    home-mobile.png
  README.md
```

## How to run

### Option 1: Open the file

Open `index.html` in a modern browser.

### Option 2: Run a local server

From the project folder, run:

```bash
python3 -m http.server 4173
```

Then open:

```text
http://127.0.0.1:4173/
```

## How I approached the project

I kept the event data separate in `js/data.js` so the list can later be replaced by an API response without rewriting the interface. The main JavaScript file renders event cards from that data, which means the home page, event list, detail view and registration summary all use the same source of truth.

Search and filters work together. The search checks the important text fields, while the category, city and month controls narrow the same result set. Sorting is applied after filtering. If the filtered list is empty, the page shows a clear message and a button to reset the filters instead of leaving a blank area.

The detail and registration views use the event ID in the URL hash, for example `#event/2` and `#register/2`. This keeps navigation simple in a static project while still giving each event its own shareable view.

For the registration form, each field is checked before submission. Invalid fields receive a red border and a specific message, and focus moves to the first problem. A valid form shows a success state and reduces the displayed seat count for that session.

The layout uses CSS grid for event cards and page sections. On smaller screens the grids collapse to one column, filters move above the results and the navigation becomes a menu button. This keeps text readable and controls easy to tap on a phone.

## Challenges

The main challenge was keeping every view consistent without a framework. I solved this by rendering cards, details and the registration summary from one event data array and by reusing the same card function wherever an event appears.

Another challenge was making the filters predictable. Search, category, city, month and sorting all update one shared state object, then the list is rendered again from that state. This avoids separate lists getting out of sync.

For mobile layout, the filter panel and event cards needed enough room without making the page feel crowded. CSS grid breakpoints move the layout from multiple columns to one column, and the navigation changes to a menu button on small screens.

## Incomplete features

The required frontend features are complete. Backend registration storage, user accounts, payments, live ticketing, organizer tools and email confirmation are intentionally outside this assessment version and are listed as limitations below.

## Screenshots

### Home page

![EventSphere home page](screenshots/home-desktop.png)

### Events list and filters

![EventSphere events list](screenshots/events-desktop.png)

### Event detail

![EventSphere event detail](screenshots/event-detail.png)

### Registration form

![EventSphere registration form](screenshots/registration.png)

### Mobile home page

![EventSphere mobile home page](screenshots/home-mobile.png)

## Current limitations

- Event data is sample data stored in JavaScript.
- Registration is validated in the browser only and is not sent to a backend or database.
- There is no payment gateway or real ticket booking.
- Seat changes last only for the current browser session.
- Event photographs are sample images from Unsplash and do not show the actual sample venues.

## Photo credits

Event photographs are from Unsplash and are stored locally in `assets/events` so the project also works without loading images from another website.

## Possible next improvements

- Connect the event list and registration form to a backend API
- Add user accounts and saved events
- Add a map for each venue
- Add calendar export and email confirmation
- Add an organizer dashboard for creating and editing events
