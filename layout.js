// layout.js — compute non-overlapping positions for cards using simple grid layout
(function(){
  function ready(fn){
    if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(fn,0);
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(() => {
    const container = document.querySelector('.diagram');
    if (!container) return;

    // Define layout grid: (col, row) positions where each cell is spaced to avoid overlaps
    const cardWidth = 240;
    const cardHeight = 200;
    const colSpacing = cardWidth + 50;    // column spacing in pixels
    const rowSpacing = cardHeight + 100;  // row spacing in pixels

    // Manual grid positioning: row 0, 1, 2, 3 x col 0, 1, 2, 3, 4
    const layout = {
      'users': {col: 0, row: 0},
      'drivers': {col: 1, row: 0},
      'buses': {col: 2, row: 0},
      'routes': {col: 3, row: 0},
      'stops': {col: 4, row: 0},

      'route_stops': {col: 2, row: 1},
      'route_assignments': {col: 1, row: 1},
      'stop_arrivals': {col: 3, row: 1},

      'notifications': {col: 0, row: 2},
      'lost_found': {col: 0, row: 1},
      'feedbacks': {col: 0, row: 3},
      'bus_location_logs': {col: 2, row: 2},
      'student_location_logs': {col: 1, row: 2}
    };

    function applyLayout(){
      let maxCol = 0, maxRow = 0;

      // position each card
      Object.keys(layout).forEach(nodeId => {
        const el = document.querySelector('.' + nodeId);
        if (!el) return;

        const {col, row} = layout[nodeId];
        const left = 40 + col * colSpacing;
        const top = 100 + row * rowSpacing;

        el.style.left = left + 'px';
        el.style.top = top + 'px';
        el.style.width = cardWidth + 'px';

        maxCol = Math.max(maxCol, col);
        maxRow = Math.max(maxRow, row);
      });

      // resize container to fit all cards
      const totalWidth = 40 + (maxCol + 1) * colSpacing + 80;
      const totalHeight = 100 + (maxRow + 1) * rowSpacing + 100;
      container.style.minHeight = totalHeight + 'px';
      container.style.minWidth = totalWidth + 'px';
    }

    // apply initial layout
    applyLayout();

    // reapply on resize
    window.addEventListener('resize', () => setTimeout(applyLayout, 100));

    // expose for debugging
    window.__diagram_layout = applyLayout;
  });

})();
