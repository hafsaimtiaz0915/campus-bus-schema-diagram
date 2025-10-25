// three-diagram.js — render connectors and arrowheads using three.js for more precise visuals
(function(){
  function log(...args){ console.log('[three-diagram]', ...args); }

  function ready(fn){
    if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(fn,0);
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(() => {
    if (typeof THREE === 'undefined') { log('three.js not loaded'); return; }

    const container = document.querySelector('.diagram');
    const svg = document.getElementById('connectors');
    if (!container) { log('diagram container not found'); return; }

    // hide the old SVG connectors (we'll render with WebGL)
    if (svg) svg.style.display = 'none';

    const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true, transparent:true});
    renderer.setPixelRatio(window.devicePixelRatio || 1);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.style.zIndex = '10';
    container.appendChild(renderer.domElement);

    let width = 0, height = 0;
    const scene = new THREE.Scene();
    // IMPORTANT: Do NOT set a background color; keep it transparent so cards show through
    // Orthographic camera: match pixel coordinates, Y increases downward (top-left origin)
    const camera = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);

    function resize(){
      const rect = container.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(300, Math.floor(rect.height));
      renderer.setSize(width, height, false);
      // Set camera frustum to match container pixel dimensions
      // Note: we want top-left (0,0), so we set left=0, right=width, top=0, bottom=height
      camera.left = 0;
      camera.right = width;
      camera.top = 0;
      camera.bottom = height;
      camera.near = -1;
      camera.far = 1000;
      camera.updateProjectionMatrix();
      render();
    }

    // convert page coords relative to container top-left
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

    // connections list (keep in sync with diagram.js)
    const connections = [
      ['.users', '.drivers', 0x2c3e50],
      ['.buses', '.route_assignments', 0x2c3e50],
      ['.routes', '.route_stops', 0x2c3e50],
      ['.stops', '.route_stops', 0x2c3e50],
      ['.route_assignments', '.stop_arrivals', 0x2c3e50],
      ['.buses', '.bus_location_logs', 0x27ae60],
      ['.users', '.notifications', 0xc0392b],
      ['.users', '.lost_found', 0x8e44ad],
      ['.users', '.feedbacks', 0xf39c12],
      ['.users', '.student_location_logs', 0x2980b9]
    ];

    const objects = [];

    function clearScene(){
      while(objects.length) {
        const o = objects.pop();
        scene.remove(o);
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      }
    }

    function draw(){
      clearScene();
      connections.forEach(([srcSel, dstSel, color]) => {
        const src = document.querySelector(srcSel);
        const dst = document.querySelector(dstSel);
        if (!src || !dst) return;
        const r1 = getRect(src);
        const r2 = getRect(dst);
        const p1 = rectEdgePoint(r1, r2.centerX, r2.centerY);
        const p2 = rectEdgePoint(r2, r1.centerX, r1.centerY);

        // Direction vector from p1 to p2
        let vx = p2.x - p1.x, vy = p2.y - p1.y;
        const len = Math.hypot(vx, vy) || 1;
        const ux = vx / len, uy = vy / len;
        
        // Back off the arrow endpoint so the arrowhead doesn't overlap the card
        const arrowLength = 16;
        const arrowEnd = {
          x: p2.x - ux * arrowLength,
          y: p2.y - uy * arrowLength
        };

        // Draw line from p1 to arrowEnd
        const positions = new Float32Array([
          p1.x, p1.y, 0,
          arrowEnd.x, arrowEnd.y, 0
        ]);
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.LineBasicMaterial({color: color, linewidth: 3});
        const line = new THREE.Line(geom, mat);
        scene.add(line);
        objects.push(line);

        // Draw arrowhead as a simple triangle pointing toward p2
        const arrowSize = 10;
        const px = arrowEnd.x;
        const py = arrowEnd.y;
        
        // Triangle points: tip at p2, two back corners
        const backOffset = arrowSize * 0.6;
        const sideOffset = arrowSize * 0.4;
        
        const arrowPositions = new Float32Array([
          // Tip of arrow (pointing toward p2)
          p2.x, p2.y, 0,
          // Left back corner
          px - ux * backOffset - uy * sideOffset,
          py - uy * backOffset + ux * sideOffset,
          0,
          // Right back corner
          px - ux * backOffset + uy * sideOffset,
          py - uy * backOffset - ux * sideOffset,
          0
        ]);
        
        const arrowGeo = new THREE.BufferGeometry();
        arrowGeo.setAttribute('position', new THREE.BufferAttribute(arrowPositions, 3));
        arrowGeo.setIndex([0, 1, 2]); // triangle indices
        
        const arrowMat = new THREE.MeshBasicMaterial({color: color});
        const arrow = new THREE.Mesh(arrowGeo, arrowMat);
        scene.add(arrow);
        objects.push(arrow);
      });
    }

    function render(){
      // Simple render: no Y-flipping needed since camera is set up correctly
      renderer.render(scene, camera);
    }

    function redraw(){
      draw();
      render();
    }

    window.addEventListener('resize', () => { resize(); redraw(); });
    window.addEventListener('scroll', () => { redraw(); });

    // Observe mutations to reposition when cards change
    const mo = new MutationObserver(() => { redraw(); });
    mo.observe(document.body, {subtree:true, childList:true, attributes:true});

    // initial setup
    resize();
    // small timeout after fonts/layout settle
    setTimeout(redraw, 150);

    // expose for debugging
    window.__three_diagram_redraw = redraw;
    log('three-diagram initialized');
  });
})();
