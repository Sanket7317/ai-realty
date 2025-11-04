import React, { useEffect, useState } from "react";
import axios from "axios";
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from "@react-google-maps/api";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const containerStyle = { width: "100%", height: "400px", borderRadius: "12px" };
const defaultCenter = { lat: 20.5937, lng: 78.9629 }; // Center: India

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState({ todayCount: 0, weekCount: 0, totalCount: 0 });
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: process.env.REACT_APP_GOOGLE_MAPS_KEY,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const resStats = await axios.get(`${API_URL}/api/stats`);
        const resSubs = await axios.get(`${API_URL}/api/submissions`);
        setStats(resStats.data);
        setSubmissions(resSubs.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch analytics.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p className="text-center text-violet-300">Loading analytics...</p>;
  if (error) return <p className="text-center text-red-400">{error}</p>;

  return (
    <div className="bg-white/5 border border-violet-400 backdrop-blur-md rounded-2xl p-8 w-full max-w-5xl mx-auto shadow-lg text-white mt-12">
      <h2 className="text-2xl font-bold text-center mb-6">📊 Form Submissions Analytics</h2>

      {/* Stats Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-violet-600/20 border border-violet-400 rounded-xl p-6 text-center">
          <h3 className="text-xl font-semibold">Today</h3>
          <p className="text-3xl font-bold text-violet-300">{stats.todayCount}</p>
        </div>

        <div className="bg-violet-600/20 border border-violet-400 rounded-xl p-6 text-center">
          <h3 className="text-xl font-semibold">This Week</h3>
          <p className="text-3xl font-bold text-violet-300">{stats.weekCount}</p>
        </div>

        <div className="bg-violet-600/20 border border-violet-400 rounded-xl p-6 text-center">
          <h3 className="text-xl font-semibold">Total</h3>
          <p className="text-3xl font-bold text-violet-300">{stats.totalCount}</p>
        </div>
      </div>

      {/* Map Visualization */}
      <h3 className="text-xl font-semibold mb-4">🗺 Customer Locations</h3>
      {isLoaded ? (
        <GoogleMap mapContainerStyle={containerStyle} center={defaultCenter} zoom={5}>
          {submissions
            .filter((s) => s.location?.lat && s.location?.lng)
            .map((s, i) => (
              <Marker
                key={i}
                position={{ lat: s.location.lat, lng: s.location.lng }}
                onClick={() => setSelected(s)}
              />
            ))}

          {selected && (
            <InfoWindow
              position={{ lat: selected.location.lat, lng: selected.location.lng }}
              onCloseClick={() => setSelected(null)}
            >
              <div>
                <h4 className="font-bold">{selected.fullName}</h4>
                <p>{selected.city}</p>
                <small>{new Date(selected.createdAt).toLocaleString()}</small>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      ) : (
        <p className="text-violet-300">Loading map...</p>
      )}
    </div>
  );
}
