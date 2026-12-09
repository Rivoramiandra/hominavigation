
import { useEffect, useRef } from 'react'
import * as maplibregl from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

import 'maplibre-gl/dist/maplibre-gl.css'

maplibregl.setWorkerUrl(workerUrl)

interface CarteHopitalProps {
  className?: string
}

function CarteHopital({ className = '' }: CarteHopitalProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null)
  const mapInstance = useRef<maplibregl.Map | null>(null)

  useEffect(() => {
    if (!mapContainer.current || mapInstance.current) return

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          qgis: {
            type: 'raster',
            tiles: ['/map-tiles/{z}/{x}/{y}.png'],
            tileSize: 256,
            minzoom: 16,
            maxzoom: 19,
          },
        },
        layers: [
          {
            id: 'qgis-raster',
            type: 'raster',
            source: 'qgis',
            paint: {
              'raster-fade-duration': 0,
            },
          },
        ],
      },
      center: [47.5433042, -18.8978352],
      zoom: 17,
      minZoom: 16,
      maxZoom: 19,
      attributionControl: false,
    })

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: false,
        showZoom: true,
      }),
      'top-right',
    )

    map.on('load', () => {
      console.log('Carte QGIS HOMI chargée avec succès.')
    })

    map.on('error', (event) => {
      console.error('Erreur MapLibre :', event.error)
    })

    mapInstance.current = map

    return () => {
      map.remove()
      mapInstance.current = null
    }
  }, [])

  return (
    <div
      ref={mapContainer}
      className={`hospital-map ${className}`}
      aria-label="Carte QGIS du Centre Hospitalier de Soavinandriana"
    />
  )
}

export default CarteHopital
