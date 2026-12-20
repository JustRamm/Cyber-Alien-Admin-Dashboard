import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { evaluateClockInNow } from '../utils/attendance';
import '../styles/ClockInModal.css';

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

export const ClockInModal = () => {
  const {
    clockInModalOpen,
    setClockInModalOpen,
    isClockedIn,
    handleClockIn,
    handleClockOut,
    studioStats
  } = useApp();

  const [distanceMeters, setDistanceMeters] = useState(0);
  const [accuracyLabel, setAccuracyLabel] = useState('Acquiring...');
  const [gpsCoords, setGpsCoords] = useState(null);

  useEffect(() => {
    if (!clockInModalOpen || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = Math.round(pos.coords.accuracy || 15);
        const dist = haversineMeters(lat, lng, studioStats.hubLat || 9.9312, studioStats.hubLng || 76.2673);
        setDistanceMeters(dist);
        setAccuracyLabel(`± ${acc}m`);
        setGpsCoords({ lat: lat.toFixed(4), lng: lng.toFixed(4) });
      },
      () => {
        setDistanceMeters(0);
        setAccuracyLabel('Remote / Fallback');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [clockInModalOpen, studioStats.hubLat, studioStats.hubLng]);

  if (!clockInModalOpen) return null;

  const isWithin = distanceMeters <= (studioStats.geofenceRadiusMeters || 150);
  const punctuality = evaluateClockInNow();

  return (
    <div className="modal-backdrop-overlay" onClick={() => setClockInModalOpen(false)}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close-btn"
          onClick={() => setClockInModalOpen(false)}
          aria-label="Close dialog"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>close</span>
        </button>

        <div className="modal-header-block">
          <div className="font-label-caps" style={{ color: 'var(--color-secondary)' }}>
            // LIVE GPS &amp; GEOFENCE TELEMETRY
          </div>
          <h2 className="modal-title">
            {isClockedIn ? 'Active Punch Verification' : 'Punch Clock-In Request'}
          </h2>
          <p className="modal-subtitle">
            Validating your live device coordinates against {studioStats.hubName}.
          </p>
        </div>

        {/* Verification Status Card */}
        <div className="modal-radar-mini">
          <div className="verification-status-banner">
            <span className="status-dot pulse"></span>
            <span>
              {gpsCoords
                ? isWithin
                  ? `WITHIN PERIMETER: ${distanceMeters}M FROM KOCHI HQ`
                  : `REMOTE / OUTSIDE HQ: ${distanceMeters >= 1000 ? `${(distanceMeters / 1000).toFixed(1)}KM` : `${distanceMeters}M`} (${gpsCoords.lat}, ${gpsCoords.lng})`
                : 'ACQUIRING LIVE GPS COORDINATES...'}
            </span>
          </div>

          <div className="telemetry-rows-grid">
            <div className="telemetry-data-card">
              <div className="telemetry-data-title">Target Hub</div>
              <div className="telemetry-data-val">Kochi HQ</div>
            </div>
            <div className="telemetry-data-card">
              <div className="telemetry-data-title">Perimeter Limit</div>
              <div className="telemetry-data-val">{studioStats.geofenceRadiusMeters} Meters</div>
            </div>
            <div className="telemetry-data-card">
              <div className="telemetry-data-title">GPS Accuracy</div>
              <div className="telemetry-data-val">{accuracyLabel}</div>
            </div>
            <div className="telemetry-data-card">
              <div className="telemetry-data-title">Shift Status (9 AM)</div>
              <div className="telemetry-data-val" style={{ color: punctuality.color }}>
                {punctuality.label}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="modal-actions-footer">
          {!isClockedIn ? (
            <button
              type="button"
              className="modal-punch-confirm-btn"
              onClick={() =>
                handleClockIn({
                  distance: distanceMeters,
                  accuracy: accuracyLabel,
                  lat: gpsCoords ? Number(gpsCoords.lat) : null,
                  lng: gpsCoords ? Number(gpsCoords.lng) : null,
                  verified: true
                })
              }
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>my_location</span>
              <span>Confirm Live GPS Clock-In</span>
            </button>
          ) : (
            <button
              type="button"
              className="modal-punch-confirm-btn"
              style={{ backgroundColor: 'var(--color-primary-container)', border: '1px solid var(--color-secondary)' }}
              onClick={handleClockOut}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
              <span>Clock Out & Sign Off Timesheet</span>
            </button>
          )}

          <button
            type="button"
            className="modal-secondary-action-btn"
            onClick={() => {
              // Simulate walking outside geofence for testing
              setSimulatedDistance(simulatedDistance === 28 ? 190 : 28);
            }}
          >
            Simulate Distance ({simulatedDistance === 28 ? 'Toggle Outside Bounds' : 'Toggle Inside 28m'})
          </button>
        </div>
      </div>
    </div>
  );
};

