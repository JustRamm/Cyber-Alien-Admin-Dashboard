import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { UserAvatar } from './UserAvatar';
import '../styles/GeofenceRadar.css';

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export const GeofenceRadar = ({ showSwitcher = true, compact = false }) => {
  const { employees, currentUser, studioStats, showToast } = useApp();
  const [activeHub, setActiveHub] = useState('LIVE'); // 'LIVE' = user's real browser GPS, 'KOCHI' = Kochi HQ
  const [mapTheme, setMapTheme] = useState('dark'); // 'dark', 'standard', 'satellite'
  const [interactiveMode, setInteractiveMode] = useState(false);

  const [liveCoords, setLiveCoords] = useState(null);
  const [gpsStatus, setGpsStatus] = useState('LOCATING'); // 'LOCATING' | 'LOCKED' | 'DENIED'

  const fetchRealLocation = useCallback((notify = false) => {
    if (!navigator.geolocation) {
      setGpsStatus('DENIED');
      if (notify) showToast('Geolocation is not supported by your browser.', 'error');
      return;
    }
    setGpsStatus('LOCATING');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
          accuracy: Math.round(pos.coords.accuracy || 15)
        };
        setLiveCoords(coords);
        setGpsStatus('LOCKED');
        if (notify) {
          showToast(`Live GPS locked: ${coords.lat}, ${coords.lng} (±${coords.accuracy}m)`, 'success');
        }
      },
      () => {
        setGpsStatus('DENIED');
        if (notify) {
          showToast('Location permission denied. Showing Cyber Aliens HQ, Kochi.', 'info');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }, [showToast]);

  useEffect(() => {
    fetchRealLocation(false);
  }, [fetchRealLocation]);

  const hqLat = studioStats.hubLat || 9.9312;
  const hqLng = studioStats.hubLng || 76.2673;

  const displayLat = activeHub === 'LIVE' && liveCoords ? liveCoords.lat : hqLat;
  const displayLng = activeHub === 'LIVE' && liveCoords ? liveCoords.lng : hqLng;

  const distanceFromHQ = liveCoords
    ? haversineMeters(liveCoords.lat, liveCoords.lng, hqLat, hqLng)
    : currentUser.currentDistanceMeters || 0;

  const insideCount = employees.filter(
    e => e.geofenceStatus === 'INSIDE_PERIMETER' || e.geofenceStatus === 'REMOTE_APPROVED'
  ).length;
  const outsideCount = employees.filter(
    e => e.geofenceStatus === 'OUT_OF_BOUNDS' || e.geofenceStatus === 'BREACH_FLAGGED'
  ).length;

  const otherMembers = employees
    .filter(e => e.id !== currentUser.id && e.lastLat != null && e.lastLng != null)
    .slice(0, 4);

  const getPinPosition = (lat, lng) => {
    const dLat = (lat - displayLat) * 111000;
    const dLng = (lng - displayLng) * 111000 * Math.cos((displayLat * Math.PI) / 180);
    const clampedX = Math.max(-35, Math.min(35, dLng / 20));
    const clampedY = Math.max(-35, Math.min(35, -dLat / 20));
    return { top: `${48 + clampedY}%`, left: `${48 + clampedX}%` };
  };

  const googleMapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const mapTypeParam = mapTheme === 'satellite' ? 'satellite' : 'roadmap';
  const delta = 0.008;
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${displayLng - delta}%2C${displayLat - delta}%2C${displayLng + delta}%2C${displayLat + delta}&layer=mapnik&marker=${displayLat}%2C${displayLng}`;
  const googleEmbedUrl = googleMapsKey
    ? `https://www.google.com/maps/embed/v1/view?key=${googleMapsKey}&center=${displayLat},${displayLng}&zoom=16&maptype=${mapTypeParam}`
    : osmUrl;

  const coordLabel =
    activeHub === 'LIVE' && liveCoords
      ? `LIVE_GPS: ${liveCoords.lat}° N, ${liveCoords.lng}° E`
      : `KOCHI_HQ: ${hqLat}° N, ${hqLng}° E`;

  const handlePinClick = (emp, customDist) => {
    const dist = customDist ?? emp.currentDistanceMeters ?? 0;
    showToast(
      `${emp.name}: ${dist >= 1000 ? `${(dist / 1000).toFixed(1)}km` : `${dist}m`} • ${emp.geofenceStatus || 'ACTIVE'}`,
      'info'
    );
  };

  return (
    <div className={`geofence-radar-monolith ${compact ? 'compact' : ''}`}>
      {/* Top Monolith HUD Header */}
      <div className="radar-monolith-header">
        <div className="monolith-header-left">
          <div className="monolith-geofence-pill">
            <span className="live-dot pulse"></span>
            <span>
              {activeHub === 'LIVE' && liveCoords
                ? `YOUR LIVE LOCATION // ±${liveCoords.accuracy}M GPS`
                : `CYBER ALIENS KOCHI HQ // ${studioStats.geofenceRadiusMeters}M RADIUS`}
            </span>
          </div>
          <div className="monolith-coords">
            {gpsStatus === 'LOCATING' && activeHub === 'LIVE' ? 'Fetching your real GPS coordinates...' : coordLabel}
          </div>
        </div>

        {/* Right HUD Controls */}
        <div className="radar-header-controls">
          <div className="radar-map-mode-pill">
            <button
              type="button"
              className={`mode-btn ${mapTheme === 'dark' ? 'active' : ''}`}
              onClick={() => setMapTheme('dark')}
              title="Tactical Dark Map"
            >
              🌘 Dark Map
            </button>
            <button
              type="button"
              className={`mode-btn ${mapTheme === 'standard' ? 'active' : ''}`}
              onClick={() => setMapTheme('standard')}
              title="Standard Map"
            >
              🗺 Standard
            </button>
            <button
              type="button"
              className={`mode-btn ${mapTheme === 'satellite' ? 'active' : ''}`}
              onClick={() => setMapTheme('satellite')}
              title="Satellite View"
            >
              🛰 Satellite
            </button>
          </div>

          <button
            type="button"
            className="map-interact-toggle"
            onClick={() => {
              setActiveHub('LIVE');
              fetchRealLocation(true);
            }}
            title="Refresh my real GPS location"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>my_location</span>
            <span>Locate Me</span>
          </button>

          <button
            type="button"
            className={`map-interact-toggle ${interactiveMode ? 'interactive' : ''}`}
            onClick={() => setInteractiveMode(!interactiveMode)}
            title={interactiveMode ? 'Map interactive (pan/zoom enabled)' : 'Radar locked (click pins)'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '15px' }}>
              {interactiveMode ? 'pan_tool' : 'lock'}
            </span>
            <span>{interactiveMode ? 'Pan Mode' : 'Radar Lock'}</span>
          </button>

          {showSwitcher && (
            <div className="monolith-hub-tabs">
              <button
                type="button"
                className={`hub-tab-btn ${activeHub === 'LIVE' ? 'active' : ''}`}
                onClick={() => setActiveHub('LIVE')}
              >
                My Live GPS ({gpsStatus === 'LOCKED' ? 'Locked' : gpsStatus === 'LOCATING' ? '...' : 'Fallback'})
              </button>
              <button
                type="button"
                className={`hub-tab-btn ${activeHub === 'KOCHI' ? 'active' : ''}`}
                onClick={() => setActiveHub('KOCHI')}
              >
                Kochi HQ ({insideCount})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Radar Map Canvas */}
      <div className="radar-hud-canvas">
        <div className="radar-google-map-layer">
          <iframe
            key={`${displayLat}-${displayLng}-${mapTheme}`}
            title="Live Geolocation Map"
            className={`radar-google-map-frame ${mapTheme} ${interactiveMode ? 'pointer-active' : ''}`}
            src={googleEmbedUrl}
            loading="lazy"
          />
          {mapTheme === 'dark' && <div className="radar-dark-vignette" />}
        </div>

        <div className={`radar-hud-overlay-container ${interactiveMode ? 'pass-through' : ''}`}>
          <svg
            className="radar-concentric-svg"
            viewBox="0 0 1000 560"
            preserveAspectRatio="xMidYMid slice"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="hubCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#b90538" stopOpacity="0.85" />
                <stop offset="40%" stopColor="#b90538" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#b90538" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="sweepGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#b90538" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#b90538" stopOpacity="0" />
              </linearGradient>
            </defs>

            <g transform="translate(500, 280)">
              <circle r="360" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" strokeDasharray="6 6" />
              <circle r="260" fill="none" stroke="rgba(255, 255, 255, 0.14)" strokeWidth="1.2" strokeDasharray="4 4" />
              <circle r="150" fill="rgba(185, 5, 56, 0.14)" stroke="#b90538" strokeWidth="2" />
              <circle r="75" fill="none" stroke="rgba(255, 255, 255, 0.18)" strokeWidth="1" />

              <g className="radar-rotating-sweep">
                <path d="M 0,0 L 260,0 A 260,260 0 0,1 210,150 Z" fill="url(#sweepGradient)" />
                <line x1="0" y1="0" x2="260" y2="0" stroke="#b90538" strokeWidth="1.8" />
              </g>

              <circle r="32" fill="url(#hubCoreGlow)" />
              <circle r="6" fill="#b90538" />
              <circle r="2.5" fill="#ffffff" />

              <g transform="translate(0, -150)">
                <rect
                  x="-96"
                  y="-12"
                  width="192"
                  height="24"
                  rx="12"
                  fill="#b90538"
                  filter="drop-shadow(0 2px 8px rgba(185,5,56,0.6))"
                />
                <text
                  x="0"
                  y="4"
                  fill="#ffffff"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                  fontSize="9.5"
                  fontWeight="800"
                  letterSpacing="0.08em"
                  textAnchor="middle"
                >
                  {activeHub === 'LIVE' && liveCoords ? 'LIVE DEVICE GPS PERIMETER' : '150M HUB GEOFENCE PERIMETER'}
                </text>
              </g>
            </g>
          </svg>

          {/* Current User Live Pin */}
          {currentUser && (
            <div
              className="specialist-callout-item alex-callout"
              style={{ top: '48%', left: '46%' }}
              onClick={() => handlePinClick(currentUser, distanceFromHQ)}
              title={`${currentUser.name} — Live GPS`}
            >
              <div className="callout-avatar-wrap">
                <UserAvatar src={currentUser.avatar} name={currentUser.name} className="callout-avatar-img" />
              </div>
              <div className="callout-text-pill">
                {currentUser.name.split(' ')[0]} •{' '}
                {liveCoords
                  ? `${distanceFromHQ >= 1000 ? `${(distanceFromHQ / 1000).toFixed(1)}km` : `${distanceFromHQ}m`} from HQ`
                  : 'Locating...'}
              </div>
              <span className="beacon-anchor-dot alex-anchor"></span>
            </div>
          )}

          {/* Live Teammate Pins (only shown for teammates with real saved GPS coordinates) */}
          {otherMembers.map((member) => {
            const pos = getPinPosition(member.lastLat, member.lastLng);
            const dist = haversineMeters(member.lastLat, member.lastLng, hqLat, hqLng);
            return (
              <div
                key={member.id}
                className="specialist-callout-item sarah-callout"
                style={pos}
                onClick={() => handlePinClick(member, dist)}
              >
                <div className="callout-avatar-wrap">
                  <UserAvatar src={member.avatar} name={member.name} className="callout-avatar-img" />
                </div>
                <div className="callout-text-pill">
                  {member.name.split(' ')[0]} • {dist >= 1000 ? `${(dist / 1000).toFixed(1)}km` : `${dist}m`}
                </div>
                <span className="beacon-anchor-dot sarah-anchor"></span>
              </div>
            );
          })}
        </div>

        {/* Top-Left Box: Real-Time GPS Trace */}
        <div className="hud-trace-box">
          <div className="trace-tag-crimson">// REAL-TIME GPS TRACE</div>
          <div className="trace-variance-line">
            Accuracy:{' '}
            <span className="variance-val">
              {liveCoords ? `± ${liveCoords.accuracy}m` : gpsStatus === 'LOCATING' ? 'Acquiring...' : 'Unavailable'}
            </span>
          </div>
          <div className="trace-mesh-line">
            Node: {studioStats.cluster}
          </div>
        </div>

        {/* Bottom-Left Pill: Inside Bounds vs Outside Geofence */}
        <div className="hud-bounds-summary-pill">
          <span className="bounds-stat">
            <span className="status-dot-active"></span> {insideCount} Active / Remote
          </span>
          <span className="bounds-separator">|</span>
          <span className="bounds-stat alert">
            <span className="status-dot-alert"></span> {outsideCount} Outside Geofence
          </span>
        </div>
      </div>
    </div>
  );
};
