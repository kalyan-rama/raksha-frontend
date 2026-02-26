import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Html } from "@react-three/drei";
import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { io } from "socket.io-client";

const socket = io("https://raksha-backend-2rnb.onrender.com");

/* ===============================
   LAT LNG → 3D COORDINATES
================================= */
function latLngToVector3(lat, lng, radius = 2) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/* ===============================
   EARTH GLOBE
================================= */
function Globe() {
  const meshRef = useRef();
  const texture = new THREE.TextureLoader().load(
    "https://threejsfundamentals.org/threejs/resources/images/earth-day.jpg"
  );

  useFrame(() => {
    meshRef.current.rotation.y += 0.0015;
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshStandardMaterial map={texture} />
    </mesh>
  );
}

/* ===============================
   EMERGENCY DOT
================================= */
function EmergencyPoint({ lat, lng }) {
  const ref = useRef();
  const position = latLngToVector3(lat, lng);

  useFrame(({ clock }) => {
    const scale = 1 + Math.sin(clock.getElapsedTime() * 3) * 0.3;
    ref.current.scale.set(scale, scale, scale);
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial
        color="red"
        emissive="red"
        emissiveIntensity={1.5}
      />
    </mesh>
  );
}

/* ===============================
   RISK GLOW ZONE
================================= */
function RiskZone({ lat, lng }) {
  const position = latLngToVector3(lat, lng, 2.05);

  return (
    <mesh position={position}>
      <sphereGeometry args={[0.2, 16, 16]} />
      <meshStandardMaterial
        color="orange"
        transparent
        opacity={0.4}
      />
    </mesh>
  );
}

/* ===============================
   ANIMATED FLIGHT ARC
================================= */
function FlightArc({ fromLat, fromLng, toLat, toLng }) {
  const progressRef = useRef(0);
  const lineRef = useRef();

  const points = [
    latLngToVector3(fromLat, fromLng),
    latLngToVector3(
      (fromLat + toLat) / 2,
      (fromLng + toLng) / 2,
      2.8
    ),
    latLngToVector3(toLat, toLng),
  ];

  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.BufferGeometry().setFromPoints(
    curve.getPoints(100)
  );

  useFrame(() => {
    progressRef.current += 0.005;
    if (progressRef.current > 1) progressRef.current = 0;
  });

  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color="cyan" linewidth={3} />
    </line>
  );
}

/* ===============================
   MAIN CONTROL ROOM
================================= */
export default function ControlRoom3D() {
  const [emergencies, setEmergencies] = useState([]);
  const [riskZones, setRiskZones] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5001/emergency")
      .then((res) => res.json())
      .then((data) => setEmergencies(data));

    fetch("http://localhost:5001/emergency/prediction")
      .then((res) => res.json())
      .then((data) => setRiskZones(data));

    socket.on("newEmergency", (data) => {
      setEmergencies((prev) => [data, ...prev]);
    });

    socket.on("riskUpdate", (data) => {
      setRiskZones(data);
    });

    return () => {
      socket.off("newEmergency");
      socket.off("riskUpdate");
    };
  }, []);

  return (
    <div className="h-screen bg-black">
      <Canvas camera={{ position: [0, 0, 6] }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} />
        <Stars radius={100} depth={50} count={5000} factor={4} />

        <Globe />

        {/* Emergency Points */}
        {emergencies.map((e) => (
          <EmergencyPoint
            key={e._id}
            lat={e.location.lat}
            lng={e.location.lng}
          />
        ))}

        {/* Risk Glow Zones */}
        {riskZones.slice(0, 3).map((r, i) => (
          <RiskZone key={i} lat={17.385} lng={78.4867} />
        ))}

        {/* Flight Animation Between First 2 Emergencies */}
        {emergencies.length > 1 && (
          <FlightArc
            fromLat={emergencies[0].location.lat}
            fromLng={emergencies[0].location.lng}
            toLat={emergencies[1].location.lat}
            toLng={emergencies[1].location.lng}
          />
        )}

        <OrbitControls enableZoom />
      </Canvas>

      {/* Floating AI Panel */}
      <div className="absolute top-5 left-5 bg-black/70 text-white p-4 rounded-xl backdrop-blur-lg">
        <h2 className="font-bold text-lg mb-2">
          🤖 AI Risk Monitor
        </h2>
        {riskZones.slice(0, 5).map((r, i) => (
          <div key={i} className="flex justify-between">
            <span>{r.district}</span>
            <span className="text-red-400">
              {r.riskScore}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}