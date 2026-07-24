import { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import socket from "../socket";
import { useAuth } from "../context/AuthContext";

// Fix default marker icon paths (common Leaflet + bundler issue)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function LiveMap() {
  const { user } = useAuth();
  const [myLocation, setMyLocation] = useState(null);
  const [otherLocations, setOtherLocations] = useState({}); // { userId: {lat, lng} }
  const watchIdRef = useRef(null);

  // Start watching my own location
  useEffect(() => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMyLocation({ lat: latitude, lng: longitude });
        socket.emit("share_location", { userId: user._id, latitude, longitude });
      },
      (err) => console.error("Geolocation error:", err),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchIdRef.current);
  }, [user]);

  // Listen for others' location updates
  useEffect(() => {
    const handleUpdate = ({ userId, latitude, longitude }) => {
      if (userId === user._id) return; // ignore our own broadcast
      setOtherLocations((prev) => ({
        ...prev,
        [userId]: { lat: latitude, lng: longitude },
      }));
    };

    socket.on("location_update", handleUpdate);
    return () => socket.off("location_update", handleUpdate);
  }, [user]);

  if (!myLocation) return <p>Getting your location...</p>;

  return (
    <MapContainer center={[myLocation.lat, myLocation.lng]} zoom={13} style={{ height: "500px", width: "100%" }}>
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[myLocation.lat, myLocation.lng]}>
        <Popup>You</Popup>
      </Marker>
      {Object.entries(otherLocations).map(([userId, loc]) => (
        <Marker key={userId} position={[loc.lat, loc.lng]}>
          <Popup>User: {userId}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export default LiveMap;