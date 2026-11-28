import { useEffect, useState } from 'react';
import { Circle, CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './location-map.css';

const DEFAULT_CENTER = [11.341, 77.717];

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect([event.latlng.lat, event.latlng.lng]);
    }
  });
  return null;
}

function MapCenter({ point }) {
  const map = useMap();
  useEffect(() => {
    if (point) map.setView(point, Math.max(map.getZoom(), 13));
  }, [map, point]);
  return null;
}

export default function LocationMap({ point, onSelect, workers = [], radiusKm = 15, height = 360, showRadius = true, showCurrentLocation = true, locationLabel = 'Selected search location' }) {
  const center = point || DEFAULT_CENTER;
  const [locationError, setLocationError] = useState('');

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationError('Location access is not available in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocationError('');
        onSelect([position.coords.latitude, position.coords.longitude]);
      },
      () => setLocationError('Could not access your location. Choose a point on the map instead.')
    );
  }

  return (
    <div className="location-map-wrap">
      {showCurrentLocation&&<button className="location-map-current btn btn-outline btn-sm" type="button" onClick={useCurrentLocation}>Use my location</button>}
      {showCurrentLocation&&locationError&&<p className="form-message" role="status">{locationError}</p>}
      <div className="location-map" style={{ height }}>
      <MapContainer center={center} zoom={point ? 13 : 11} scrollWheelZoom className="location-map-canvas">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {onSelect&&<MapClickHandler onSelect={onSelect} />}
        <MapCenter point={point} />
        {point && <>
          {showRadius&&<Circle center={point} radius={radiusKm * 1000} pathOptions={{ color: '#0b4737', fillColor: '#4caa75', fillOpacity: 0.1 }} />}
          <CircleMarker center={point} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#0b4737', fillOpacity: 1 }}>
            <Popup>{locationLabel}</Popup>
          </CircleMarker>
        </>}
        {workers.map(worker => (
          <CircleMarker
            key={worker._id}
            center={[worker.latitude, worker.longitude]}
            radius={7}
            pathOptions={{ color: '#fff', weight: 2, fillColor: '#43a66c', fillOpacity: 1 }}
          >
            <Popup><strong>{worker.name}</strong><br />{worker.profession} · {worker.location}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      </div>
    </div>
  );
}
