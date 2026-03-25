import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Leaflet 기본 마커 아이콘 fix
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const DAY_COLORS = {
  1: '#ef4444',
  2: '#f59e0b',
  3: '#10b981',
  4: '#3b82f6',
  5: '#8b5cf6',
  6: '#ec4899',
  7: '#6366f1',
};

function getDayColor(day) {
  return DAY_COLORS[day] || '#6b7280';
}

function createDayIcon(day, order) {
  const color = getDayColor(day);
  return L.divIcon({
    className: 'map-marker',
    html: `<div style="
      background: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 800;
      font-size: 13px;
      font-family: system-ui;
    ">${order}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -20],
  });
}

const KK_CENTER = [5.9804, 116.0735];

export default function MapView({ placesByDay, totalDays, filterDay, onSelectPlace }) {
  // filterDay가 있으면 해당 DAY만, 없으면 전체
  const daysToShow = filterDay
    ? [filterDay]
    : Array.from({ length: totalDays }, (_, i) => i + 1);

  const allConfirmedWithCoords = daysToShow.flatMap(day =>
    (placesByDay[day] || [])
      .filter(p => p.coordinates && p.coordinates.lat && p.coordinates.lng)
      .map((p, idx) => ({ ...p, order: idx + 1 }))
  );

  if (allConfirmedWithCoords.length === 0) {
    return (
      <div className="map-empty">
        <p>📍 확정된 장소가 없어요</p>
        <p style={{ fontSize: '0.85em', marginTop: '0.5rem' }}>
          목록에서 장소를 클릭하고 "DAY N에 갈래!"로 추가해보세요
        </p>
      </div>
    );
  }

  return (
    <div className="map-container">
      <div className="map-legend">
        {daysToShow.map(day => (
          (placesByDay[day]?.length > 0) && (
            <span key={day} className="map-legend__item">
              <span
                className="map-legend__dot"
                style={{ background: getDayColor(day) }}
              />
              DAY {day}
            </span>
          )
        ))}
      </div>
      <MapContainer
        center={KK_CENTER}
        zoom={12}
        style={{ height: '100%', width: '100%', borderRadius: '12px' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* DAY별 경로 라인 */}
        {daysToShow.map(day => {
          const dayPlaces = (placesByDay[day] || []).filter(
            p => p.coordinates && p.coordinates.lat && p.coordinates.lng
          );
          if (dayPlaces.length < 2) return null;
          const positions = dayPlaces.map(p => [p.coordinates.lat, p.coordinates.lng]);
          return (
            <Polyline
              key={`line-${day}`}
              positions={positions}
              color={getDayColor(day)}
              weight={3}
              opacity={0.6}
              dashArray="8 6"
            />
          );
        })}

        {/* 마커 */}
        {daysToShow.flatMap(day =>
          (placesByDay[day] || [])
            .filter(p => p.coordinates && p.coordinates.lat && p.coordinates.lng)
            .map((place, idx) => (
              <Marker
                key={place.id}
                position={[place.coordinates.lat, place.coordinates.lng]}
                icon={createDayIcon(day, idx + 1)}
                eventHandlers={{ click: () => onSelectPlace(place) }}
              >
                <Popup>
                  <div className="map-popup">
                    <span
                      style={{
                        background: getDayColor(day),
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontSize: '0.75em',
                        fontWeight: 700,
                      }}
                    >
                      DAY {day}
                    </span>
                    <br />
                    <strong>{place.name}</strong>
                    <br />
                    <span style={{ fontSize: '0.85em', color: '#64748b' }}>
                      {place.description}
                    </span>
                  </div>
                </Popup>
              </Marker>
            ))
        )}
      </MapContainer>
    </div>
  );
}
