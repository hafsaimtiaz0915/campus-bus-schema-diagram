# Campus Bus System — Database Schema Diagram

An interactive HTML/CSS/JavaScript visualization of a campus bus management system database schema with auto-layout and SVG connectors showing relationships between tables.

## Features

✅ **Interactive Schema Diagram**
- 13 database tables with their fields and constraints
- PK (Primary Key) and FK (Foreign Key) annotations
- ENUM types clearly marked
- Color-coded relationship arrows

✅ **Smart Layout**
- Automatic grid-based positioning to avoid overlaps
- Responsive to window resizing
- Clean visual hierarchy

✅ **SVG Connectors**
- Precise arrows pointing to target tables
- Color-coded by relationship type
- Auto-redraws on DOM changes

## Files

- `index.html` — Main diagram page with legend and notes
- `styles.css` — Layout and styling for cards and page
- `layout.js` — Grid-based auto-positioning logic
- `svg-connectors.js` — SVG line and arrowhead rendering
- `diagram.js` — Legacy connector script (optional)
- `three-diagram.js` — Legacy three.js renderer (optional)

## Quick Start

### Local Preview

```bash
cd "schema fyp"
python -m http.server 8080
```

Then open: `http://localhost:8080/index.html`

### View Diagram

Open `index.html` directly in any modern browser (Chrome, Firefox, Edge, Safari).

## Database Schema Overview

### Core Tables

- **users** — All users (admin, employee, student) with role-based access
- **drivers** — Driver records (extends users)
- **buses** — Bus fleet with status and location tracking
- **routes** — Bus routes with start/end points and shift times
- **stops** — Physical bus stops with coordinates
- **route_stops** — Mapping of stops to routes with sequence order
- **route_assignments** — Bus + driver assignments to routes

### Tracking & Logs

- **bus_location_logs** — GPS tracking history (consider timeseries DB for scale)
- **student_location_logs** — Student location history
- **stop_arrivals** — ETA and actual arrival times per stop

### User Management

- **notifications** — Alerts and messages to users
- **lost_found_items** — Lost and found item tracking
- **feedbacks** — User complaints and suggestions

### Additional Considerations

- **Fee table** — Student fee tracking (payment status, due dates)
- **Department table** — Department information
- **Indexing** — Composite indexes on FK columns for join performance
- **Partitioning** — Time-based partitioning for `bus_location_logs` at scale
- **Security** — Encrypt passwords, enforce RBAC at application level

## Customization

### Change Layout Direction

Edit `layout.js` to modify grid spacing:

```javascript
const colSpacing = cardWidth + 50;    // Column spacing
const rowSpacing = cardHeight + 100;  // Row spacing
```

Or rearrange the `layout` object to change table positions:

```javascript
const layout = {
  'users': {col: 0, row: 0},
  'drivers': {col: 1, row: 0},
  // ... etc
};
```

### Export as Image

1. Open the diagram in browser
2. Use Print (Ctrl+P / Cmd+P) → Save as PDF (landscape mode)
3. Or use Full Page Screenshot extension for PNG

## Tech Stack

- **HTML5** — Structure and semantic markup
- **CSS3** — Grid layout and responsive design
- **JavaScript (Vanilla)** — No frameworks, pure DOM manipulation
- **SVG** — Vector graphics for connectors

## Browser Support

- Chrome 60+
- Firefox 55+
- Edge 79+
- Safari 12+

## Future Enhancements

- [ ] Draggable cards with live connector updates
- [ ] Toggle between layout modes (grid / hierarchical)
- [ ] Export as SQL DDL statements
- [ ] Dark mode theme
- [ ] Search/filter tables
- [ ] Zoom and pan controls
- [ ] React/Vue component version

## License

Open source — feel free to use and modify for your project.

## Contact

For questions or improvements, submit an issue or pull request.
