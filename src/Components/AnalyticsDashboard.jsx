import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { loadMapmyIndia } from "../utils/loadMapmyIndia";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

export default function AnalyticsDashboard() {
  const [stats, setStats] = useState({
    todayCount: 0,
    weekCount: 0,
    totalCount: 0,
  });
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  // Fetch Stats + Submissions
  useEffect(() => {
    async function fetchData() {
      try {
        const resStats = await axios.get(`${API_URL}/api/stats`);
        const resSubs = await axios.get(`${API_URL}/api/submissions`);
        setStats(resStats.data || {});
        setSubmissions(resSubs.data || []);
      } catch (e) {
        console.error("Fetch error:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Initialize Map Only Once
  useEffect(() => {
    loadMapmyIndia(() => {
      if (!mapDivRef.current) return;
      if (mapRef.current) return;

      mapRef.current = new window.MapmyIndia.Map(mapDivRef.current, {
        center: [20.5937, 78.9629], // India center
        zoom: 5,
      });
    });
  }, []);

  // Add markers when submissions change
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove old markers
    markersRef.current.forEach((m) => {
      try {
        m.remove();
      } catch (_) {}
    });
    markersRef.current = [];

    submissions
      .filter((s) => s.location?.lat && s.location?.lng)
      .forEach((s) => {
        const marker = window.L.marker([s.location.lat, s.location.lng]).addTo(
          mapRef.current
        );

        marker.on("click", () => setSelected(s));

        markersRef.current.push(marker);
      });
  }, [submissions]);

  if (loading) {
    return <p className="text-center text-violet-300">Loading Analytics...</p>;
  }

  return (
    <div className="bg-white/5 border border-violet-400 backdrop-blur-md rounded-2xl p-8 w-full max-w-5xl mx-auto shadow-lg text-white mt-12">
      <h2 className="text-2xl font-bold text-center mb-6">
        📊 Form Submission Analytics
      </h2>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-violet-600/20 border border-violet-400 rounded-xl p-6 text-center">
          <h3 className="text-xl font-semibold">Today</h3>
          <p className="text-3xl font-bold text-violet-300">
            {stats.todayCount}
          </p>
        </div>

        <div className="bg-violet-600/20 border border-violet-400 rounded-xl p-6 text-center">
          <h3 className="text-xl font-semibold">This Week</h3>
          <p className="text-3xl font-bold text-violet-300">
            {stats.weekCount}
          </p>
        </div>

        <div className="bg-violet-600/20 border border-violet-400 rounded-xl p-6 text-center">
          <h3 className="text-xl font-semibold">Total</h3>
          <p className="text-3xl font-bold text-violet-300">
            {stats.totalCount}
          </p>
        </div>
      </div>

      {/* Map */}
      <h3 className="text-xl font-semibold mb-4">🗺 Customer Locations</h3>

      <div
        ref={mapDivRef}
        style={{
          height: "400px",
          width: "100%",
          borderRadius: "12px",
          background: "#ddd",
        }}
      />

      {/* Info Box */}
      {selected && (
        <div className="bg-violet-900/40 border border-violet-500 p-4 rounded-xl mt-4">
          <h4 className="font-bold text-lg mb-1">{selected.fullName}</h4>
          <p>{selected.city}</p>
          <small>{new Date(selected.createdAt).toLocaleString()}</small>
          <button
            onClick={() => setSelected(null)}
            className="ml-3 text-violet-300 hover:underline"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}
