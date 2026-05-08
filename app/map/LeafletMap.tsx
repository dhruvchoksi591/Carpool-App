'use client'

import 'leaflet/dist/leaflet.css'
import { Circle, CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet'
import type { Student } from './MapView'

const TRANSPORT_COLOR: Record<NonNullable<Student['transport_default']>, string> = {
  car: '#5b9bd5',
  bus: '#5bb85b',
  walking: '#e8a520',
  other: '#a880c8',
}

const ACCENT = '#f5a623'

type Props = {
  myLat: number
  myLng: number
  myName: string
  students: Student[]
  onSelect: (s: Student) => void
}

export default function LeafletMap({ myLat, myLng, myName, students, onSelect }: Props) {
  return (
    <MapContainer
      center={[myLat, myLng]}
      zoom={14}
      scrollWheelZoom
      style={{ height: '100%', width: '100%', background: '#0b1220' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <Circle
        center={[myLat, myLng]}
        radius={1000}
        pathOptions={{
          color: ACCENT,
          weight: 1,
          opacity: 0.5,
          fillColor: ACCENT,
          fillOpacity: 0.06,
        }}
      />

      <CircleMarker
        center={[myLat, myLng]}
        radius={9}
        pathOptions={{
          color: '#fff',
          weight: 2,
          fillColor: ACCENT,
          fillOpacity: 1,
        }}
      >
        <Tooltip direction="top" offset={[0, -8]} opacity={0.95}>You ({myName})</Tooltip>
      </CircleMarker>

      {students.map(s => {
        const color = s.transport_default ? TRANSPORT_COLOR[s.transport_default] : '#888'
        return (
          <CircleMarker
            key={s.id}
            center={[s.lat, s.lng]}
            radius={7}
            pathOptions={{
              color: '#0a0e16',
              weight: 1.5,
              fillColor: color,
              fillOpacity: 0.95,
            }}
            eventHandlers={{ click: () => onSelect(s) }}
          >
            <Tooltip direction="top" offset={[0, -6]} opacity={0.9}>
              {(s.full_name || `Student #${s.display_number ?? '?'}`)} · {(s.distance_m / 1000).toFixed(2)} km
            </Tooltip>
          </CircleMarker>
        )
      })}
    </MapContainer>
  )
}
