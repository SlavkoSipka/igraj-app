'use client'
import { useMapEvents } from 'react-leaflet'

interface MapClickHandlerProps {
  onPick: (lat: number, lng: number) => void
}

export function MapClickHandler({ onPick }: MapClickHandlerProps) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

