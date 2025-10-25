// diagram.js — dynamically draw connectors between table cards so arrows point to nearest edges
(function(){
  const connections = [
    // [source selector, target selector, color(optional)]
    ['.users', '.drivers', '#2c3e50'],
    ['.buses', '.route_assignments', '#2c3e50'],
    ['.routes', '.route_stops', '#2c3e50'],
    ['.stops', '.route_stops', '#2c3e50'],
    ['.route_assignments', '.stop_arrivals', '#2c3e50'],
    ['.buses', '.bus_location_logs', '#27ae60'],
    ['.users', '.notifications', '#c0392b'],
    ['.users', '.lost_found', '#8e44ad'],
    ['.users', '.feedbacks', '#f39c12'],
    ['.users', '.student_location_logs', '#2980b9']
  ];

  const svg = document.getElementById('connectors');

  function getRect(el){
    const r = el.getBoundingClientRect();
    // convert to svg coordinates: svg is positioned absolute over container; use page coordinates relative to svg's top-left
    const svgRect = svg.getBoundingClientRect();
    return {
      left: r.left - svgRect.left,
      top: r.top - svgRect.top,
      width: r.width,
      height: r.height,
      centerX: r.left - svgRect.left + r.width/2,
      centerY: r.top - svgRect.top + r.height/2
    };
  }

  // find intersection point of line from center to target with the border of rectangle
  function rectEdgePoint(rect, targetX, targetY){
    const cx = rect.centerX, cy = rect.centerY;
    const dx = targetX - cx, dy = targetY - cy;
    if (dx === 0 && dy === 0) return {x:cx, y:cy};

    // half sizes
    const hw = rect.width / 2;
    const hh = rect.height / 2;

    // compute scale factors to reach the vertical/horizontal edges
    const scaleX = dx === 0 ? Infinity : hw / Math.abs(dx);
    const scaleY = dy === 0 ? Infinity : hh / Math.abs(dy);

    const scale = Math.min(scaleX, scaleY);
    // intersection point on the rectangle border (in svg coords centered at rect.center)
    const px = cx + dx * scale;
    const py = cy + dy * scale;

    // clamp to rectangle edges (safety)
    const clampX = Math.max(rect.left, Math.min(rect.left + rect.width, px));
    const clampY = Math.max(rect.top, Math.min(rect.top + rect.height, py));
    return {x: clampX, y: clampY};
  }

  function clearLines(){
    // remove existing lines except <defs>
    Array.from(svg.querySelectorAll('line')).forEach(n => n.remove());
  }

  function draw(){
    if(!svg) return;
    clearLines();
    connections.forEach(([srcSel, dstSel, color]) => {
      const src = document.querySelector(srcSel);
      const dst = document.querySelector(dstSel);
      if(!src || !dst) return;
      const r1 = getRect(src);
      const r2 = getRect(dst);

      // compute edge points
      const p1 = rectEdgePoint(r1, r2.centerX, r2.centerY);
      const p2 = rectEdgePoint(r2, r1.centerX, r1.centerY);

      // back off the target endpoint slightly so the arrow marker does not overlap the card border
      const markerOffset = 8; // pixels
      const vx = p2.x - p1.x;
      const vy = p2.y - p1.y;
      const dist = Math.hypot(vx, vy) || 1;
      if (dist > markerOffset + 2) {
        const ux = vx / dist;
        const uy = vy / dist;
        p2.x = p2.x - ux * markerOffset;
        p2.y = p2.y - uy * markerOffset;
      }

      const line = document.createElementNS('http://www.w3.org/2000/svg','line');
      line.setAttribute('x1', p1.x.toFixed(1));
      line.setAttribute('y1', p1.y.toFixed(1));
      line.setAttribute('x2', p2.x.toFixed(1));
      line.setAttribute('y2', p2.y.toFixed(1));
      line.setAttribute('stroke', color || '#2c3e50');
      line.setAttribute('stroke-width','2');
      line.setAttribute('stroke-linecap','round');
      line.setAttribute('marker-end','url(#arrow)');
      line.setAttribute('fill','none');
      svg.appendChild(line);
    });
  }

  // redraw on load and resize. Also observe DOM changes in case user resizes/repositions cards (useful when editing css)
  window.addEventListener('load', () => setTimeout(draw, 50));
  window.addEventListener('resize', () => setTimeout(draw, 50));
  window.addEventListener('scroll', () => setTimeout(draw, 50));

  // observe for layout changes
  const observer = new MutationObserver(() => setTimeout(draw, 50));
  observer.observe(document.body, {attributes:true, childList:true, subtree:true});

  // initial draw attempt in case script loaded after resources
  setTimeout(draw, 200);

  // expose for debugging
  window.__diagram_redraw = draw;

})();
