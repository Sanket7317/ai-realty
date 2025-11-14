import React, { useEffect, useRef } from "react";
import { loadMapmyIndia } from "../utils/loadMapmyIndia";

export default function MapPicker({ onLocationSelect }) {
  const mapContainerRef = useRef(null);
  const mapInstance = useRef(null);
  const markerInstance = useRef(null);

  useEffect(() => {
    loadMapmyIndia(() => {
      // Prevent duplicate initialization
      if (mapInstance.current) return;

      const container = mapContainerRef.current;
      if (!container) return;

      mapInstance.current = new window.MapmyIndia.Map(container, {
        center: [28.6139, 77.209], // Delhi
        zoom: 12,
      });

      mapInstance.current.on("click", (e) => {
        const { lat, lng } = e.latlng;

        // Remove old marker
        if (markerInstance.current) {
          markerInstance.current.remove();
        }

        markerInstance.current = window.L.marker([lat, lng]).addTo(
          mapInstance.current
        );

        onLocationSelect({ lat, lng });
      });
    });
  }, [onLocationSelect]);

  return (
    <div
      ref={mapContainerRef}
      id="map-container"
      style={{
        width: "100%",
        height: "350px",
        borderRadius: "12px",
        background: "#e5e5e5",
      }}
    />
  );
}
