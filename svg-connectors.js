// svg-connectors.js — draw connectors using pure SVG
(function(){
  function ready(fn){
    if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(fn,0);
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(() => {
    const svg = document.getElementById('connectors');
    const container = document.querySelector('.diagram');
    if (!svg || !container) return;

    const connections = [
      ['.users', '.drivers', '#2c3e50', 'arrowhead'],
      ['.buses', '.route_assignments', '#2c3e50', 'arrowhead'],
      ['.routes', '.route_stops', '#2c3e50', 'arrowhead'],
      ['.stops', '.route_stops', '#2c3e50', 'arrowhead'],
      ['.route_assignments', '.stop_arrivals', '#2c3e50', 'arrowhead'],
      ['.buses', '.bus_location_logs', '#27ae60', 'arrowhead-green'],
      ['.users', '.notifications', '#c0392b', 'arrowhead-red'],
      ['.users', '.lost_found', '#8e44ad', 'arrowhead-purple'],
      ['.users', '.feedbacks', '#f39c12', 'arrowhead-orange'],
      ['.users', '.student_location_logs', '#2980b9', 'arrowhead-blue']
    ];

    function getRect(el){
      const r = el.getBoundingClientRect();
      const c = container.getBoundingClientRect();
      return {
        left: r.left - c.left,
        top: r.top - c.top,
        width: r.width,
        height: r.height,
        centerX: r.left - c.left + r.width/2,
        centerY: r.top - c.top + r.height/2
      };
    }

    function rectEdgePoint(rect, targetX, targetY){
      const cx = rect.centerX, cy = rect.centerY;
      const dx = targetX - cx, dy = targetY - cy;
      if (dx === 0 && dy === 0) return {x:cx, y:cy};
      const hw = rect.width / 2, hh = rect.height / 2;
      const scaleX = dx === 0 ? Infinity : hw / Math.abs(dx);
      const scaleY = dy === 0 ? Infinity : hh / Math.abs(dy);
      const scale = Math.min(scaleX, scaleY);
      const px = cx + dx * scale;
      const py = cy + dy * scale;
      const clampX = Math.max(rect.left, Math.min(rect.left + rect.width, px));
      const clampY = Math.max(rect.top, Math.min(rect.top + rect.height, py));
      return {x: clampX, y: clampY};
    }

    function clearLines(){
      Array.from(svg.querySelectorAll('line')).forEach(n => n.remove());
    }

    function draw(){
      clearLines();
      
      // Get container dimensions for viewBox
      const contRect = container.getBoundingClientRect();
      const contWidth = Math.floor(contRect.width);
      const contHeight = Math.floor(contRect.height);
      svg.setAttribute('viewBox', `0 0 ${contWidth} ${contHeight}`);

      connections.forEach(([srcSel, dstSel, color, markerId]) => {
        const src = document.querySelector(srcSel);
        const dst = document.querySelector(dstSel);
        if (!src || !dst) return;
        
        const r1 = getRect(src);
        const r2 = getRect(dst);
        const p1 = rectEdgePoint(r1, r2.centerX, r2.centerY);
        const p2 = rectEdgePoint(r2, r1.centerX, r1.centerY);

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', p1.x);
        line.setAttribute('y1', p1.y);
        line.setAttribute('x2', p2.x);
        line.setAttribute('y2', p2.y);
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', '2');
        line.setAttribute('marker-end', `url(#${markerId})`);
        svg.appendChild(line);
      });
    }

    // redraw on load, resize, scroll
    window.addEventListener('load', () => setTimeout(draw, 100));
    window.addEventListener('resize', () => setTimeout(draw, 100));
    window.addEventListener('scroll', () => setTimeout(draw, 100));

    const observer = new MutationObserver(() => setTimeout(draw, 100));
    observer.observe(document.body, {attributes:true, childList:true, subtree:true});

    setTimeout(draw, 200);
    window.__svg_redraw = draw;
  });
})();
