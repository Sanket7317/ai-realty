import React, { useCallback, useState } from "react";
import { GoogleMap, useJsApiLoader, Marker } from "@react-google-maps/api";

const containerStyle = {
  width: "100%",
  height: "300px",
  borderRadius: "12px",
};

const defaultCenter = { lat: 28.6139, lng: 77.2090 }; // Default: New Delhi

export default function MapPicker({ onLocationSelect }) {
  const [marker, setMarker] = useState(null);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY, // add in .env
  });

  const handleClick = useCallback(
    (e) => {
      const location = { lat: e.latLng.lat(), lng: e.latLng.lng() };
      setMarker(location);
      onLocationSelect(location);
    },
    [onLocationSelect]
  );

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={defaultCenter}
      zoom={11}
      onClick={handleClick}
    >
      {marker && <Marker position={marker} />}
    </GoogleMap>
  ) : (
    <p className="text-violet-300 text-sm">Loading map...</p>
  );
}
