import * as THREE from '../vendor/three.module.js';

const R = 3;
const RAD = Math.PI / 180;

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
  if (Math.abs(latitude) > 68) return new THREE.Color('#eaf7fb');
  if (latitude >= 12 && latitude <= 34 && (longitude >= -18 && longitude <= 55 || longitude >= 115 && longitude <= 150 || longitude >= -125 && longitude <= -105)) return new THREE.Color('#d9b56e');
  if (Math.abs(latitude) < 18) return new THREE.Color('#71b951');
  const colors = ['#67ad50', '#79b956', '#6da94b', '#86bd5c', '#75b34e'];
  const name = feature.properties?.NAME || feature.properties?.ADMIN || 'land';
  const hash = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return new THREE.Color(colors[hash % colors.length]);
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
  const positions = geometry.attributes.position;
  const offset = buffers.positions.length / 3;
  const color = paletteFor(feature, lat, lon);
  for (let i = 0; i < positions.count; i++) {
    const point = geoVector(positions.getX(i), positions.getY(i), R + 0.045);
    buffers.positions.push(point.x, point.y, point.z);
    buffers.normals.push(point.x / point.length(), point.y / point.length(), point.z / point.length());
    buffers.colors.push(color.r, color.g, color.b);
  }
  const indices = geometry.index ? geometry.index.array : Array.from({ length: positions.count }, (_, i) => i);
  for (const index of indices) buffers.indices.push(offset + index);
  geometry.dispose();

  // A fine, sunlit coastline follows the real polygon outline and makes the raised land edge legible.
  const outline = unwrapRing(coordinates[0]);
  const outlinePoints = outline.map(([x, y]) => geoVector(x, y, R + 0.052));
  for (let i = 0; i < outlinePoints.length - 1; i++) {
    buffers.coastlines.push(...outlinePoints[i].toArray(), ...outlinePoints[i + 1].toArray());
  }
}

function installLandGeometry(group, buffers) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(buffers.positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(buffers.normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(buffers.colors, 3));
  geometry.setIndex(buffers.indices);
  const land = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0, side: THREE.DoubleSide }));
  land.castShadow = true;
  land.receiveShadow = true;
  group.add(land);
  const coastGeometry = new THREE.BufferGeometry();
  coastGeometry.setAttribute('position', new THREE.Float32BufferAttribute(buffers.coastlines, 3));
  group.add(new THREE.LineSegments(coastGeometry, new THREE.LineBasicMaterial({ color: '#bed47c', transparent: true, opacity: 0.7 })));
}

function addMountain(group, lon, lat, height, color = '#8eab59') {
  const base = geoVector(lon, lat, R + 0.055);
  const normal = base.clone().normalize();
  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.55, height, 6, 1),
    new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true })
  );
  mountain.position.copy(base).addScaledVector(normal, height * 0.38);
  mountain.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  mountain.castShadow = true;
  group.add(mountain);
  const snow = new THREE.Mesh(
    new THREE.ConeGeometry(height * 0.19, height * 0.32, 6, 1),
    new THREE.MeshStandardMaterial({ color: '#fff8e7', roughness: 0.9, flatShading: true })
  );
  snow.position.copy(base).addScaledVector(normal, height * 0.87);
  snow.quaternion.copy(mountain.quaternion);
  group.add(snow);
}

function addTree(group, lon, lat, scale = 0.09, palm = false) {
  const base = geoVector(lon, lat, R + 0.054);
  const normal = base.clone().normalize();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(scale * 0.1, scale * 0.13, scale * 0.8, 5),
    new THREE.MeshStandardMaterial({ color: palm ? '#9e6940' : '#725038', roughness: 1 })
  );
  trunk.position.copy(base).addScaledVector(normal, scale * 0.4);
  trunk.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  group.add(trunk);
  const crown = new THREE.Mesh(
    palm ? new THREE.SphereGeometry(scale * 0.62, 5, 4) : new THREE.ConeGeometry(scale * 0.58, scale * 1.1, 5),
    new THREE.MeshStandardMaterial({ color: palm ? '#269c54' : '#327849', roughness: 1, flatShading: true })
  );
  crown.position.copy(base).addScaledVector(normal, scale * 1.05);
  crown.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
  group.add(crown);
}

function makeMarker(dest) {
  const button = document.createElement('button');
  button.className = `globe-destination-marker ${dest.unlocked ? 'is-unlocked' : 'is-locked'}`;
  button.type = 'button';
  button.dataset.destination = dest.id;
  const offsets = {
    serang: [-34, -27], cisauk: [42, -30], magelang: [-38, 30],
    jogja: [45, 34], bali: [55, -5], bunaken: [38, -17], tokyo: [36, -10]
  };
  const [dx, dy] = offsets[dest.id] || [34, -20];
  button.style.setProperty('--label-x', `${dx}px`);
  button.style.setProperty('--label-y', `${dy}px`);
  button.innerHTML = `<span class="globe-marker-pin">${dest.id === 'cisauk' ? '🏠' : '📍'}</span><span class="globe-marker-leader" style="width:${Math.hypot(dx, dy)}px;transform:rotate(${Math.atan2(dy, dx)}rad)"></span><span class="globe-marker-badge"><span class="globe-marker-name">${dest.shortName}</span><span class="globe-marker-lock">${dest.unlocked ? '⭐' : '🔒'}</span></span>`;
  button.setAttribute('aria-label', `Pilih ${dest.shortName}${dest.unlocked ? '' : ', terkunci'}`);
  return button;
}

export function mountWorldGlobe(host, destinations, { onSelect, onUnlockStatus }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#71d7df');
  scene.fog = new THREE.Fog('#a4e6e4', 9, 18);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(0, 0, 9.2);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.domElement.className = 'world-globe-canvas';
  renderer.domElement.setAttribute('aria-label', 'Globe 3D yang dapat diputar untuk menjelajahi destinasi');
  host.appendChild(renderer.domElement);

  const world = new THREE.Group();
  world.rotation.y = -110 * RAD;
  world.rotation.x = 7 * RAD;
  scene.add(world);

  scene.add(new THREE.HemisphereLight('#f0ffff', '#627749', 2.05));
  const keyLight = new THREE.DirectionalLight('#fff4d8', 3.1);
  keyLight.position.set(-5, 7, 8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);
  const fill = new THREE.DirectionalLight('#a2f5ff', 1.05);
  fill.position.set(6, -2, 4);
  scene.add(fill);

  const ocean = new THREE.Mesh(
    new THREE.SphereGeometry(R, 64, 48),
    new THREE.MeshPhysicalMaterial({ color: '#20b9c3', roughness: 0.48, metalness: 0.02, clearcoat: 0.3, clearcoatRoughness: 0.45 })
  );
  world.add(ocean);
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(R - 0.075, 48, 32),
    new THREE.MeshStandardMaterial({ color: '#826246', roughness: 1 })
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

    // Stylized terrain cues placed on real mountain ranges and rainforest regions.
    [
      [-72, -18, 0.65], [-74, -8, 0.54], [-71, 0, 0.48], [-75, 8, 0.38],
      [-112, 39, 0.55], [-105, 46, 0.48], [-123, 50, 0.42],
      [8, 46, 0.43], [12, 47, 0.38], [15, 46, 0.35],
      [82, 29, 0.65], [87, 28, 0.58], [92, 28, 0.54], [77, 32, 0.5],
      [43, 37, 0.43], [35, 32, 0.34], [138, 36, 0.34], [140, 37, 0.29],
      [100, 5, 0.22], [117, -1, 0.2], [120, -3, 0.18], [125, 1, 0.2], [134, -4, 0.19]
    ].forEach(([lon, lat, height]) => addMountain(countryLayer, lon, lat, height, lat > 60 ? '#f7f4e7' : '#91aa58'));

    [
      [-63, -4, true], [-59, -8, true], [-52, -2, true], [-66, 1, true],
      [24, -2, true], [29, 1, true], [33, -4, true],
      [103, 2, true], [110, 1, true], [117, -2, true], [121, 0, true], [126, -3, true],
      [105, -6, true], [113, -7, true], [120, -8, true], [128, -3, true], [136, -5, true],
      [145, -6, true], [150, -4, true], [154, -6, true],
      [20, 58, false], [28, 62, false], [35, 56, false], [65, 58, false], [95, 60, false]
    ].forEach(([lon, lat, palm]) => addTree(countryLayer, lon, lat, 0.095, palm));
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
    return { element, vector, dest };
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
    targetZoom = THREE.MathUtils.clamp(targetZoom + (direction === 'in' ? 0.14 : -0.14), 0.82, 1.5);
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
    const scale = 0.0052 / zoom;
    world.rotation.y += dx * scale;
    world.rotation.x = THREE.MathUtils.clamp(world.rotation.x + dy * scale, -0.75, 0.75);
    inertiaY = dx * scale;
    inertiaX = dy * scale;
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
    world.scale.setScalar(zoom);
    renderer.render(scene, camera);
    markerRows.forEach(({ element, vector }) => {
      projected.copy(vector).multiplyScalar(zoom).applyQuaternion(world.quaternion).project(camera);
      const visible = projected.z < 1 && vector.clone().applyQuaternion(world.quaternion).dot(camera.position) > 0;
      element.style.display = visible ? 'flex' : 'none';
      if (!visible) return;
      element.style.left = `${(projected.x * 0.5 + 0.5) * host.clientWidth}px`;
      element.style.top = `${(-projected.y * 0.5 + 0.5) * host.clientHeight}px`;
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
        element.querySelector('.globe-marker-lock').textContent = isUnlocked ? '⭐' : '🔒';
        element.setAttribute('aria-label', `Pilih ${dest.shortName}${isUnlocked ? '' : ', terkunci'}`);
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
