
import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

import {
  getCarteGeoJSON,
  getServiceItineraire,
} from '../../services/serviceService'

import type {
  FeatureCollection,
  Feature,
  LineString,
  GeoJsonProperties,
} from 'geojson'

import 'maplibre-gl/dist/maplibre-gl.css'

maplibregl.setWorkerUrl(workerUrl)

// ============================================================
// TYPES
// ============================================================

interface CarteHopitalProps {
  className?: string
  serviceId?: number | null
}

type RouteFeatureCollection = FeatureCollection<
  LineString,
  GeoJsonProperties
>

const EMPTY_ROUTE: RouteFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
}

// ============================================================
// COMPOSANT
// ============================================================

function CarteHopital({
  className,
  serviceId = null,
}: CarteHopitalProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)

  const [mapReady, setMapReady] = useState(false)

  // ==========================================================
  // 1. INITIALISATION DE LA CARTE
  // ==========================================================

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: mapContainer.current,

      style: {
        version: 8,
        sources: {
          'qgis-tiles': {
            type: 'raster',
            tiles: ['/map-tiles/{z}/{x}/{y}.png'],
            tileSize: 256,
            minzoom: 16,
            maxzoom: 19,
          },
        },
        layers: [
          {
            id: 'qgis-background',
            type: 'raster',
            source: 'qgis-tiles',
            minzoom: 16,
            maxzoom: 19,
          },
        ],
      },

      center: [47.5433042, -18.8978352],
      zoom: 18,
      minZoom: 16,
      maxZoom: 19,
      attributionControl: false,
    })

    mapRef.current = map

    // Contrôles de navigation
    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: true,
        showZoom: true,
        visualizePitch: false,
      }),
      'top-right',
    )

    // ========================================================
    // CHARGEMENT DES DONNÉES GÉOGRAPHIQUES
    // ========================================================

    const controller = new AbortController()

    map.on('load', async () => {
      try {
        const data = await getCarteGeoJSON(controller.signal)

        if (controller.signal.aborted) return

        // ----------------------------------------------------
        // SOURCES GEOJSON
        // ----------------------------------------------------

        map.addSource('batiments', {
          type: 'geojson',
          data: data.batiments,
        })

        map.addSource('espaces-verts', {
          type: 'geojson',
          data: data.espaces_verts,
        })

        map.addSource('parkings', {
          type: 'geojson',
          data: data.parkings,
        })

        map.addSource('services', {
          type: 'geojson',
          data: data.services,
        })

        map.addSource('itineraires', {
          type: 'geojson',
          data: data.itineraires,
        })

        // Source de l'itinéraire du service sélectionné
        map.addSource('itineraire-selectionne', {
          type: 'geojson',
          data: EMPTY_ROUTE,
        })

        // ----------------------------------------------------
        // ESPACES VERTS
        // ----------------------------------------------------

        map.addLayer({
          id: 'espaces-verts-fill',
          type: 'fill',
          source: 'espaces-verts',
          paint: {
            'fill-color': '#79c78b',
            'fill-opacity': 0.45,
          },
        })

        map.addLayer({
          id: 'espaces-verts-outline',
          type: 'line',
          source: 'espaces-verts',
          paint: {
            'line-color': '#39965b',
            'line-width': 1.5,
          },
        })

        // ----------------------------------------------------
        // PARKINGS
        // ----------------------------------------------------

        map.addLayer({
          id: 'parkings-fill',
          type: 'fill',
          source: 'parkings',
          paint: {
            'fill-color': '#f4c66a',
            'fill-opacity': 0.4,
          },
        })

        map.addLayer({
          id: 'parkings-outline',
          type: 'line',
          source: 'parkings',
          paint: {
            'line-color': '#d99a24',
            'line-width': 1.5,
          },
        })

        // ----------------------------------------------------
        // BÂTIMENTS
        // ----------------------------------------------------

        map.addLayer({
          id: 'batiments-fill',
          type: 'fill',
          source: 'batiments',
          paint: {
            'fill-color': '#d8e1ec',
            'fill-opacity': 0.8,
          },
        })

        map.addLayer({
          id: 'batiments-outline',
          type: 'line',
          source: 'batiments',
          paint: {
            'line-color': '#718096',
            'line-width': 1.5,
          },
        })

        // ----------------------------------------------------
        // ITINÉRAIRES EXISTANTS
        // ----------------------------------------------------

        map.addLayer({
          id: 'itineraires-lines',
          type: 'line',
          source: 'itineraires',
          paint: {
            'line-color': '#e99a36',
            'line-width': 2.5,
            'line-opacity': 0.85,
          },
        })

        // ----------------------------------------------------
        // SERVICES
        // ----------------------------------------------------

        map.addLayer({
          id: 'services-circles',
          type: 'circle',
          source: 'services',
          paint: {
            'circle-radius': 5,
            'circle-color': '#2563eb',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 2,
          },
        })

        // ----------------------------------------------------
        // ITINÉRAIRE SÉLECTIONNÉ : CONTOUR BLANC
        // ----------------------------------------------------

        map.addLayer({
          id: 'itineraire-selectionne-outline',
          type: 'line',
          source: 'itineraire-selectionne',
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#ffffff',
            'line-width': 10,
            'line-opacity': 0.95,
          },
        })

        // ----------------------------------------------------
        // ITINÉRAIRE SÉLECTIONNÉ : LIGNE BLEUE
        // ----------------------------------------------------

        map.addLayer({
          id: 'itineraire-selectionne-line',
          type: 'line',
          source: 'itineraire-selectionne',
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
          paint: {
            'line-color': '#2563eb',
            'line-width': 6,
            'line-opacity': 1,
          },
        })

        // ----------------------------------------------------
        // POPUPS
        // ----------------------------------------------------

        const afficherPopup = (
          event: maplibregl.MapMouseEvent,
          titre: string,
        ) => {
          const features = map.queryRenderedFeatures(event.point)

          const feature = features.find(
            (item) => item.layer?.id === titre,
          )

          if (!feature) return

          const properties = feature.properties

          if (!properties) return

          const nom =
            properties.nom ||
            properties.name ||
            'Information non disponible'

          new maplibregl.Popup({
            closeButton: true,
            closeOnClick: true,
          })
            .setLngLat(event.lngLat)
            .setHTML(
              `<div style="padding:5px">
                <strong>${String(nom)}</strong>
              </div>`,
            )
            .addTo(map)
        }

        // Popups des bâtiments
        map.on('click', 'batiments-fill', (event) => {
          afficherPopup(event, 'batiments-fill')
        })

        // Popups des espaces verts
        map.on('click', 'espaces-verts-fill', (event) => {
          afficherPopup(event, 'espaces-verts-fill')
        })

        // Popups des parkings
        map.on('click', 'parkings-fill', (event) => {
          afficherPopup(event, 'parkings-fill')
        })

        // Popups des services
        map.on('click', 'services-circles', (event) => {
          afficherPopup(event, 'services-circles')
        })

        // Popups des itinéraires existants
        map.on('click', 'itineraires-lines', (event) => {
          afficherPopup(event, 'itineraires-lines')
        })

        // ----------------------------------------------------
        // CURSEUR AU SURVOL
        // ----------------------------------------------------

        const interactiveLayers = [
          'batiments-fill',
          'espaces-verts-fill',
          'parkings-fill',
          'services-circles',
          'itineraires-lines',
        ]

        interactiveLayers.forEach((layerId) => {
          map.on('mouseenter', layerId, () => {
            map.getCanvas().style.cursor = 'pointer'
          })

          map.on('mouseleave', layerId, () => {
            map.getCanvas().style.cursor = ''
          })
        })

        setMapReady(true)
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(
            'Erreur lors du chargement de la carte :',
            error,
          )
        }
      }
    })

    map.on('error', (event) => {
      console.error('Erreur MapLibre :', event.error)
    })

    // ========================================================
    // NETTOYAGE
    // ========================================================

    return () => {
      controller.abort()
      setMapReady(false)
      map.remove()
      mapRef.current = null
    }
  }, [])

  // ==========================================================
  // 2. AFFICHAGE DE L'ITINÉRAIRE DU SERVICE SÉLECTIONNÉ
  // ==========================================================

  useEffect(() => {
    const map = mapRef.current

    if (!map || !mapReady) return

    const routeSource = map.getSource(
      'itineraire-selectionne',
    ) as maplibregl.GeoJSONSource | undefined

    if (!routeSource) return

    // Aucun service sélectionné : effacer l'itinéraire
    if (serviceId === null || serviceId === undefined) {
      routeSource.setData(EMPTY_ROUTE)
      return
    }

    const selectedServiceId = serviceId
    const controller = new AbortController()

    // Effacer l'ancien itinéraire pendant le chargement
    routeSource.setData(EMPTY_ROUTE)

    const chargerItineraire = async () => {
      try {
        const resultat = await getServiceItineraire(
          selectedServiceId,
          controller.signal,
        )

        if (controller.signal.aborted) return

        const routeFeature: Feature<
          LineString,
          GeoJsonProperties
        > = {
          type: 'Feature',
          properties: {
            service_id: resultat.service_id,
            service_nom: resultat.service_nom,
            distance_metres: resultat.distance_metres,
          },
          geometry: resultat.geometry,
        }

        const routeGeoJSON: RouteFeatureCollection = {
          type: 'FeatureCollection',
          features: [routeFeature],
        }

        routeSource.setData(routeGeoJSON)

        // ----------------------------------------------------
        // CADRER AUTOMATIQUEMENT LA CARTE SUR L'ITINÉRAIRE
        // ----------------------------------------------------

        const coordinates = resultat.geometry.coordinates

        if (coordinates.length === 0) return

        const bounds = new maplibregl.LngLatBounds(
          coordinates[0] as [number, number],
          coordinates[0] as [number, number],
        )

        coordinates.forEach((coordinate) => {
          bounds.extend(
            coordinate as [number, number],
          )
        })

        map.fitBounds(bounds, {
          padding: {
            top: 100,
            bottom: 100,
            left: 80,
            right: 80,
          },
          maxZoom: 19,
          duration: 900,
        })
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(
            'Impossible de récupérer cet itinéraire :',
            error,
          )
        }

        routeSource.setData(EMPTY_ROUTE)
      }
    }

    chargerItineraire()

    return () => {
      controller.abort()
    }
  }, [serviceId, mapReady])

  // ==========================================================
  // 3. AFFICHAGE DU CONTENEUR
  // ==========================================================

  return (
    <div
      ref={mapContainer}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 300,
      }}
    />
  )
}

export default CarteHopital
