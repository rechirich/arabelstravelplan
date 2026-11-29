import * as THREE from '../vendor/three.module.js';

const R = 3;
const RAD = Math.PI / 180;
const DEFAULT_FOV = 36;
const MIN_ZOOM = 0.82;
const MAX_ZOOM = 10;
const MAX_SURFACE_EDGE = 16 * RAD;

function geoVector(lon, lat, radius = R) {
  const phi = lat * RAD;
  const theta = lon * RAD;
  return new THREE.Vector3(
    radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.sin(phi),
    radius * Math.cos(phi) * Math.cos(theta)
  );
}

function paletteFor(feature, latitude, longitude) {
  if (Math.abs(latitude) > 68) return new THREE.Color('#f5fcff');
  if (latitude >= 12 && latitude <= 34 && ((longitude >= -18 && longitude <= 55) || (longitude >= 115 && longitude <= 150) || (longitude >= -125 && longitude <= -105))) return new THREE.Color('#f3d77a');
  if (Math.abs(latitude) < 18) return new THREE.Color('#8fe079');
  const colors = ['#8be276', '#a5e985', '#72d66f', '#c0ec83', '#78e0a2', '#b6e879', '#f2d77b'];
  const name = feature.properties?.NAME || feature.properties?.ADMIN || 'land';
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return new THREE.Color(colors[hash % colors.length]);
}

function surfaceAngle(a, b) {
  const latA = a.lat * RAD;
  const latB = b.lat * RAD;
  const deltaLon = (a.lon - b.lon) * RAD;
  const cosine = Math.sin(latA) * Math.sin(latB) + Math.cos(latA) * Math.cos(latB) * Math.cos(deltaLon);
  return Math.acos(THREE.MathUtils.clamp(cosine, -1, 1));
}

function addSphericalTriangle(buffers, triangle, color, depth = 0) {
  const [a, b, c] = triangle;
  const edgeAB = surfaceAngle(a, b);
  const edgeBC = surfaceAngle(b, c);
  const edgeCA = surfaceAngle(c, a);
  if (depth < 6 && Math.max(edgeAB, edgeBC, edgeCA) > MAX_SURFACE_EDGE) {
    const ab = { lon: (a.lon + b.lon) / 2, lat: (a.lat + b.lat) / 2 };
    const bc = { lon: (b.lon + c.lon) / 2, lat: (b.lat + c.lat) / 2 };
    const ca = { lon: (c.lon + a.lon) / 2, lat: (c.lat + a.lat) / 2 };
    addSphericalTriangle(buffers, [a, ab, ca], color, depth + 1);
    addSphericalTriangle(buffers, [ab, b, bc], color, depth + 1);
    addSphericalTriangle(buffers, [ca, bc, c], color, depth + 1);
    addSphericalTriangle(buffers, [ab, bc, ca], color, depth + 1);
    return;
  }

  const start = buffers.positions.length / 3;
  for (const coordinate of triangle) {
    const point = geoVector(coordinate.lon, coordinate.lat, R + 0.045);
    buffers.positions.push(point.x, point.y, point.z);
    buffers.normals.push(point.x / point.length(), point.y / point.length(), point.z / point.length());
    buffers.colors.push(color.r, color.g, color.b);
  }
  buffers.indices.push(start, start + 1, start + 2);
}

function unwrapRing(ring) {
  if (!ring.length) return [];
  const result = [[ring[0][0], ring[0][1]]];
  for (let i = 1; i < ring.length; i++) {
    let lon = ring[i][0];
    const previous = result[i - 1][0];
    while (lon - previous > 180) lon -= 360;
    while (lon - previous < -180) lon += 360;
    result.push([lon, ring[i][1]]);
  }
  return result;
}

function shapeFromPolygon(rings) {
  const outer = unwrapRing(rings[0]);
  if (outer.length < 4) return null;
  const shape = new THREE.Shape();
  shape.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i < outer.length; i++) shape.lineTo(outer[i][0], outer[i][1]);
  for (const rawHole of rings.slice(1)) {
    const hole = unwrapRing(rawHole);
    if (hole.length < 4) continue;
    const path = new THREE.Path();
    path.moveTo(hole[0][0], hole[0][1]);
    for (let i = 1; i < hole.length; i++) path.lineTo(hole[i][0], hole[i][1]);
    shape.holes.push(path);
  }
  return { shape, outer };
}

function addPolygon(feature, coordinates, buffers) {
  const { shape, outer } = shapeFromPolygon(coordinates);
  if (!shape) return;
  const center = outer.reduce((sum, point) => ({ lon: sum.lon + point[0], lat: sum.lat + point[1] }), { lon: 0, lat: 0 });
  const lon = center.lon / outer.length;
  const lat = center.lat / outer.length;
  const geometry = new THREE.ShapeGeometry(shape, 1);
  const color = paletteFor(feature, lat, lon);
  const positions = geometry.attributes.position;
  const indices = geometry.index ? geometry.index.array : Array.from({ length: positions.count }, (_, i) => i);
  for (let i = 0; i + 2 < indices.length; i += 3) {
    const triangle = [indices[i], indices[i + 1], indices[i + 2]].map(index => ({ lon: positions.getX(index), lat: positions.getY(index) }));
    addSphericalTriangle(buffers, triangle, color);
  }
  geometry.dispose();

  // Country and coastline outlines follow the supplied geographic polygon boundaries.
  for (const rawRing of coordinates) {
    const outline = unwrapRing(rawRing).map(([ringLon, ringLat]) => ({ lon: ringLon, lat: ringLat }));
    for (let i = 0; i + 1 < outline.length; i++) {
      const a = outline[i];
      const b = outline[i + 1];
      const segments = Math.max(1, Math.ceil(surfaceAngle(a, b) / MAX_SURFACE_EDGE));
      for (let segment = 0; segment < segments; segment++) {
        const t0 = segment / segments;
        const t1 = (segment + 1) / segments;
        const pointA = geoVector(a.lon + (b.lon - a.lon) * t0, a.lat + (b.lat - a.lat) * t0, R + 0.052);
        const pointB = geoVector(a.lon + (b.lon - a.lon) * t1, a.lat + (b.lat - a.lat) * t1, R + 0.052);
        buffers.coastlines.push(...pointA.toArray(), ...pointB.toArray());
      }
    }
  }
}

function installLandGeometry(group, buffers) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(buffers.positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(buffers.normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(buffers.colors, 3));
  geometry.setIndex(buffers.indices);
  const land = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0, side: THREE.DoubleSide }));
  group.add(land);
  const coastGeometry = new THREE.BufferGeometry();
  coastGeometry.setAttribute('position', new THREE.Float32BufferAttribute(buffers.coastlines, 3));
  group.add(new THREE.LineSegments(coastGeometry, new THREE.LineBasicMaterial({ color: '#e9ffdc', transparent: true, opacity: 0.82 })));
}

function makeMarker(dest) {
  const button = document.createElement('button');
  button.className = `globe-destination-marker ${dest.unlocked ? 'is-unlocked' : 'is-locked'} ${dest.underDevelopment ? 'is-development' : ''}`;
  button.type = 'button';
  button.dataset.destination = dest.id;
  const offsets = {
    serang: [-34, -27], cisauk: [42, -30], magelang: [-38, 30], jogja: [45, 34],
    bali: [55, -5], bunaken: [38, -17], tokyo: [36, -10], sahara: [-43, -25],
    australia: [38, -22], 'saudi-arabia': [38, -18], 'new-york': [-38, -20], brazil: [38, 26],
    portugal: [-38, -20], argentina: [38, 22], england: [-36, -18], italy: [38, 24],
    vancouver: [-38, -20], egypt: [38, 24], minnesota: [-38, -20], seattle: [38, 24],
    china: [38, -20], russia: [-38, -20], antarctica: [0, -32], sumatra: [-38, -20],
    kalimantan: [38, 24], papua: [40, -18], komodo: [-38, 26], germany: [38, -20],
    india: [38, 22], greenland: [-38, -20], ghana: [38, 22], 'south-africa': [38, 22],
    madagascar: [38, -18], kazakhstan: [-38, -20], peru: [-38, 20], mexico: [38, -20], hawaii: [-38, -20]
  };
  const pinOffsets = {
    serang: [-30, -5], cisauk: [18, -14], magelang: [-22, 20], jogja: [18, 28],
    bali: [42, 3], bunaken: [30, -30], sumatra: [-42, -35], kalimantan: [-4, -46],
    papua: [54, 2], komodo: [18, 44], vancouver: [-18, -10], seattle: [18, 12],
    portugal: [-24, 12], england: [-30, -24], italy: [20, 20], germany: [30, -17],
    india: [24, 40], greenland: [-34, -28], ghana: [28, -26], 'south-africa': [28, 32],
    madagascar: [35, 18], kazakhstan: [-28, 30], peru: [-35, -16], mexico: [30, -28], hawaii: [-32, 20]
  };
  const [dx, dy] = offsets[dest.id] || [34, -20];
  const [pinX, pinY] = pinOffsets[dest.id] || [0, 0];
  button.dataset.labelX = String(dx);
  button.dataset.labelY = String(dy);
  button.dataset.pinX = String(pinX);
  button.dataset.pinY = String(pinY);
  button.style.setProperty('--label-x', `${dx}px`);
  button.style.setProperty('--label-y', `${dy}px`);
  const markerArt = dest.logo || dest.landmark;
  const pinContent = markerArt
    ? `<img src="${markerArt}" alt="" draggable="false" />`
    : (dest.id === 'cisauk' ? '🏠' : '📍');
  button.innerHTML = `<span class="globe-marker-tether"></span><span class="globe-marker-pin">${pinContent}</span><span class="globe-marker-leader" style="width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)"></span><span class="globe-marker-badge"><span class="globe-marker-name">${dest.shortName}</span><span class="globe-marker-lock">${dest.underDevelopment ? '🛠️' : dest.unlocked ? '✨' : '🔒'}</span></span>`;
  button.setAttribute('aria-label', dest.underDevelopment
    ? `${dest.shortName}, permainan sedang dalam pengembangan`
    : `Pilih ${dest.shortName}${dest.unlocked ? '' : ', terkunci'}`);
  return button;
}

export function mountWorldGlobe(host, destinations, { onSelect, onUnlockStatus }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#75e1e7');

  const camera = new THREE.PerspectiveCamera(DEFAULT_FOV, 1, 0.1, 40);
  camera.position.set(0, 0, 9.2);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.domElement.className = 'world-globe-canvas';
  renderer.domElement.setAttribute('aria-label', 'Globe 3D yang dapat diputar untuk menjelajahi destinasi');
  host.appendChild(renderer.domElement);

  const world = new THREE.Group();
  world.rotation.y = -110 * RAD;
  world.rotation.x = 7 * RAD;
  scene.add(world);

  scene.add(new THREE.HemisphereLight('#f4ffff', '#b8d782', 1.8));
  const keyLight = new THREE.DirectionalLight('#fff7df', 2.1);
  keyLight.position.set(-5, 7, 8);
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight('#b7f8ff', 0.85);
  fill.position.set(6, -2, 4);
  scene.add(fill);

  const ocean = new THREE.Mesh(
    new THREE.SphereGeometry(R, 64, 48),
    new THREE.MeshStandardMaterial({ color: '#22c7d2', roughness: 0.56, metalness: 0 })
  );
  world.add(ocean);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(R - 0.075, 48, 32),
    new THREE.MeshStandardMaterial({ color: '#0c99a9', roughness: 1 })
  );
  world.add(core);

  const countryLayer = new THREE.Group();
  world.add(countryLayer);
  const buffers = { positions: [], normals: [], colors: [], indices: [], coastlines: [] };
  const dataPromise = fetch('public/assets/geo/countries.geojson').then(response => {
    if (!response.ok) throw new Error('Data geografi tidak dapat dimuat.');
    return response.json();
  }).then(data => {
    data.features.forEach(feature => {
      const geometry = feature.geometry;
      if (!geometry) return;
      if (geometry.type === 'Polygon') addPolygon(feature, geometry.coordinates, buffers);
      if (geometry.type === 'MultiPolygon') geometry.coordinates.forEach(polygon => addPolygon(feature, polygon, buffers));
    });
    installLandGeometry(countryLayer, buffers);

  }).catch(error => {
    console.error(error);
    host.classList.add('globe-data-error');
  });

  const markerLayer = document.createElement('div');
  markerLayer.className = 'globe-marker-layer';
  host.appendChild(markerLayer);
  const markerRows = destinations.map(dest => {
    const element = makeMarker(dest);
    markerLayer.appendChild(element);
    const vector = geoVector(dest.geo.lon, dest.geo.lat, R + 0.12);
    element.addEventListener('click', event => {
      event.stopPropagation();
      onSelect(dest.id);
    });
    return {
      element,
      vector,
      dest,
      labelOffset: [Number(element.dataset.labelX), Number(element.dataset.labelY)],
      badge: element.querySelector('.globe-marker-badge'),
      leader: element.querySelector('.globe-marker-leader'),
      tether: element.querySelector('.globe-marker-tether')
    };
  });

  const zoomControls = document.createElement('div');
  zoomControls.className = 'globe-zoom-controls';
  zoomControls.innerHTML = '<button type="button" data-zoom="in" aria-label="Perbesar globe">+</button><button type="button" data-zoom="out" aria-label="Perkecil globe">−</button>';
  host.appendChild(zoomControls);
  let zoom = 1;
  let targetZoom = 1;
  zoomControls.addEventListener('click', event => {
    const direction = event.target.closest('[data-zoom]')?.dataset.zoom;
    if (!direction) return;
    targetZoom = THREE.MathUtils.clamp(targetZoom * (direction === 'in' ? 1.25 : 0.8), MIN_ZOOM, MAX_ZOOM);
  });

  let activeMarker = 'serang';
  function setSelected(id) {
    activeMarker = id;
    markerRows.forEach(({ element, dest }) => element.classList.toggle('is-selected', dest.id === id));
  }
  setSelected(activeMarker);

  let pointer = null;
  let inertiaX = 0;
  let inertiaY = 0;
  renderer.domElement.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    renderer.domElement.setPointerCapture(event.pointerId);
    renderer.domElement.classList.add('is-grabbing');
    inertiaX = inertiaY = 0;
  });
  renderer.domElement.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) pointer.moved = true;
    const scale = 0.0052;
    world.rotation.y += dx * scale;
    world.rotation.x = THREE.MathUtils.clamp(world.rotation.x + dy * scale, -0.75, 0.75);
    inertiaY = THREE.MathUtils.clamp(dx * scale * 0.5, -0.05, 0.05);
    inertiaX = THREE.MathUtils.clamp(dy * scale * 0.5, -0.05, 0.05);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  const releasePointer = event => {
    if (pointer?.id !== event.pointerId) return;
    pointer = null;
    renderer.domElement.classList.remove('is-grabbing');
  };
  renderer.domElement.addEventListener('pointerup', releasePointer);
  renderer.domElement.addEventListener('pointercancel', releasePointer);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  function resize() {
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  resize();

  const projected = new THREE.Vector3();
  let frame = 0;
  let disposed = false;
  function animate() {
    if (disposed) return;
    if (!host.isConnected) { api.dispose(); return; }
    frame = requestAnimationFrame(animate);
    if (!pointer) {
      world.rotation.y += inertiaY;
      world.rotation.x = THREE.MathUtils.clamp(world.rotation.x + inertiaX, -0.75, 0.75);
      inertiaY *= 0.92;
      inertiaX *= 0.92;
    }
    zoom += (targetZoom - zoom) * 0.12;
    const worldScale = Math.min(zoom, 1);
    world.scale.setScalar(worldScale);
    const lensZoom = Math.max(zoom, 1);
    camera.fov = 2 * Math.atan(Math.tan(DEFAULT_FOV * RAD / 2) / lensZoom) / RAD;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    markerRows.forEach(({ element, vector, labelOffset, badge, leader, tether }) => {
      projected.copy(vector).multiplyScalar(worldScale).applyQuaternion(world.quaternion).project(camera);
      const visible = projected.z < 1 && vector.clone().applyQuaternion(world.quaternion).dot(camera.position) > 0;
      element.style.display = visible ? 'flex' : 'none';
      if (!visible) return;
      const markerX = (projected.x * 0.5 + 0.5) * host.clientWidth;
      const markerY = (-projected.y * 0.5 + 0.5) * host.clientHeight;
      const pinX = Number(element.dataset.pinX) || 0;
      const pinY = Number(element.dataset.pinY) || 0;
      element.style.left = `${markerX + pinX}px`;
      element.style.top = `${markerY + pinY}px`;
      const tetherLength = Math.hypot(pinX, pinY);
      tether.style.width = `${tetherLength}px`;
      tether.style.transform = `rotate(${Math.atan2(-pinY, -pinX)}rad)`;
      tether.style.opacity = tetherLength ? '1' : '0';

      const [preferredX, preferredY] = labelOffset;
      const halfBadgeWidth = (badge.offsetWidth || 88) / 2;
      const halfBadgeHeight = (badge.offsetHeight || 22) / 2;
      const pinCenterX = markerX + pinX + 15;
      const pinCenterY = markerY + pinY + 15;
      const badgeCenterX = THREE.MathUtils.clamp(pinCenterX + preferredX, halfBadgeWidth + 5, host.clientWidth - halfBadgeWidth - 5);
      const badgeCenterY = THREE.MathUtils.clamp(pinCenterY + preferredY, halfBadgeHeight + 5, host.clientHeight - halfBadgeHeight - 5);
      const labelX = badgeCenterX - pinCenterX;
      const labelY = badgeCenterY - pinCenterY;
      badge.style.left = `calc(50% + ${labelX}px)`;
      badge.style.top = `calc(50% + ${labelY}px)`;
      leader.style.width = `${Math.hypot(labelX, labelY)}px`;
      leader.style.transform = `rotate(${Math.atan2(labelY, labelX)}rad)`;
    });
  }
  animate();

  const api = {
    setSelected,
    refreshDestinations: () => {
      markerRows.forEach(({ element, dest }) => {
        const isUnlocked = onUnlockStatus ? onUnlockStatus(dest.id) : dest.unlocked;
        element.classList.toggle('is-unlocked', isUnlocked);
        element.classList.toggle('is-locked', !isUnlocked);
        element.querySelector('.globe-marker-lock').textContent = dest.underDevelopment ? '🛠️' : isUnlocked ? '✨' : '🔒';
        element.setAttribute('aria-label', dest.underDevelopment
          ? `${dest.shortName}, permainan sedang dalam pengembangan`
          : `Pilih ${dest.shortName}${isUnlocked ? '' : ', terkunci'}`);
      });
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      scene.traverse(object => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
        else object.material?.dispose();
      });
      renderer.dispose();
      host.replaceChildren();
    },
    ready: dataPromise
  };
  return api;
}
