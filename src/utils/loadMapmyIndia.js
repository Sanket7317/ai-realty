// frontend/src/utils/loadMapmyIndia.js

let loaded = false;
let loading = false;
let queue = [];

export const loadMapmyIndia = (cb) => {
  const KEY = process.env.REACT_APP_MAPMYINDIA_REST_API_KEY;

  if (!KEY) {
    console.error("❌ Missing MapmyIndia Key");
    return;
  }

  // Already loaded
  if (loaded && window.MapmyIndia && window.L) {
    cb();
    return;
  }

  // Loading in progress
  if (loading) {
    queue.push(cb);
    return;
  }

  loading = true;
  queue.push(cb);

  // Load Leaflet CSS
  const leafletCss = document.createElement("link");
  leafletCss.rel = "stylesheet";
  leafletCss.href = "https://unpkg.com/leaflet/dist/leaflet.css";
  document.head.appendChild(leafletCss);

  // Load Leaflet JS
  const leafletJs = document.createElement("script");
  leafletJs.src = "https://unpkg.com/leaflet/dist/leaflet.js";
  document.body.appendChild(leafletJs);

  leafletJs.onload = () => {
    // Load MapmyIndia SDK
    const mmi = document.createElement("script");
    mmi.src = `https://apis.mapmyindia.com/advancedmaps/v1/${KEY}/map_load?v=1.5`;
    document.body.appendChild(mmi);

    mmi.onload = () => {
      loaded = true;
      loading = false;
      queue.forEach((fn) => fn());
      queue = [];
    };

    mmi.onerror = () => console.error("❌ Failed to load MapmyIndia SDK");
  };
};
