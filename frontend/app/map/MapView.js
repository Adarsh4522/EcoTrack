
'use client';

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from 'react-leaflet';

export default function MapView({ observations }) {
  return (
    <MapContainer
      center={[22.5, 82.0]}
      zoom={5}
      scrollWheelZoom={true}
      className="h-[520px] w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {observations.map((item) => (
        <CircleMarker
          key={item.id}
          center={[item.lat, item.lng]}
          radius={9}
          pathOptions={{
            color: item.color,
            fillColor: item.color,
            fillOpacity: 0.8,
          }}
        >
          <Popup>
            <div className="min-w-40 text-sm">
              <strong>{item.location}</strong>
              <p className="mt-2">Category: {item.category}</p>
              <p>Status: {item.status}</p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
