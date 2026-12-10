
import { useEffect, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

import {
  getCarteGeoJSON,
  getServiceItineraire,
} from '../../services/serviceService'

import type {
  Feature,
  FeatureCollection,
  GeoJsonProperties,
  LineString,
} from 'geojson'

import 'maplibre-gl/dist/maplibre-gl.css'

maplibregl.setWorkerUrl(workerUrl)

// ============================================================
// PROPRIÉTÉS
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
// COMPOSANT CARTE
// ============================================================

function CarteHopital({
  className,
  serviceId = null,
}: CarteHopitalProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)

  const destinationMarkerRef =
    useRef<maplibregl.Marker | null>(null)

  const [mapReady, setMapReady] = useState(false)

  // ==========================================================
  // ICÔNE DE DESTINATION
  // ==========================================================

  const creerIconeDestination = () => {
    const element = document.createElement('div')

    element.innerHTML = `
      <svg
        width="42"
        height="52"
        viewBox="0 0 42 52"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M21 1C10 1 2 9 2 20
             C2 34 21 50 21 50
             C21 50 40 34 40 20
             C40 9 32 1 21 1Z"
          fill="#EA4335"
          stroke="#ffffff"
          stroke-width="2"
        />
        <circle
          cx="21"
          cy="20"
          r="7"
          fill="#ffffff"
        />
      </svg>
    `

    element.style.width = '42px'
    element.style.height = '52px'
    element.style.cursor = 'pointer'

    return element
  }

  // ==========================================================
  // INITIALISATION DE LA CARTE
  // ==========================================================

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: mapContainer.current,

      // AUCUN FOND DE CARTE EXTERNE
      style: {
        version: 8,
        sources: {},
        layers: [],
      },

      center: [47.5433042, -18.8978352],
      zoom: 18,
      minZoom: 16,
      maxZoom: 22,
      attributionControl: false,
    })

    mapRef.current = map

    // Fond de carte beige
    map.setMaxBounds(undefined as any)

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: true,
        showZoom: true,
        visualizePitch: false,
      }),
      'top-right',
    )

    const controller = new AbortController()

    // ========================================================
    // CHARGEMENT DES DONNÉES GEOJSON
    // ========================================================

    map.on('load', async () => {
      try {
        const data = await getCarteGeoJSON(controller.signal)

        if (controller.signal.aborted) return

        // ----------------------------------------------------
        // SOURCES GEOJSON : LES 9 COUCHES
        // ----------------------------------------------------

        map.addSource('batiments', {
          type: 'geojson',
          data: data.batiments,
        })

        map.addSource('bordures-routes', {
          type: 'geojson',
          data: data.bordures_routes,
        })

        map.addSource('enceinte', {
          type: 'geojson',
          data: data.enceinte,
        })

        map.addSource('itineraires', {
          type: 'geojson',
          data: data.itineraires,
        })

        map.addSource('jardins', {
          type: 'geojson',
          data: data.jardins,
        })

        map.addSource('limites', {
          type: 'geojson',
          data: data.limites,
        })

        map.addSource('parkings', {
          type: 'geojson',
          data: data.parkings,
        })

        map.addSource('routes', {
          type: 'geojson',
          data: data.routes,
        })

        map.addSource('services', {
          type: 'geojson',
          data: data.services,
        })

        // Source de l'itinéraire sélectionné
        map.addSource('itineraire-selectionne', {
          type: 'geojson',
          data: EMPTY_ROUTE,
        })

        // ====================================================
        // FOND DE CARTE
        // ====================================================

        map.addLayer({
          id: 'fond-carte',
          type: 'background',
          paint: {
            'background-color': '#E8E8D8',
          },
        })

        // ====================================================
        // 1. ENCEINTE
        // ====================================================

        map.addLayer({
          id: 'enceinte-fill',
          type: 'fill',
          source: 'enceinte',
          paint: {
            'fill-color': '#7CC35E',
            'fill-opacity': 1,
          },
        })

        // ====================================================
        // 2. ROUTES (POLYGONES)
        // ====================================================

        map.addLayer({
          id: 'routes-fill',
          type: 'fill',
          source: 'routes',
          paint: {
            'fill-color': '#CFD5D1',
            'fill-opacity': 1,
          },
        })

        map.addLayer({
          id: 'routes-outline',
          type: 'line',
          source: 'routes',
          paint: {
            'line-color': '#A7B0AB',
            'line-width': 0.76,
          },
        })

        // ====================================================
        // 3. JARDINS
        // ====================================================

        map.addLayer({
          id: 'jardins-fill',
          type: 'fill',
          source: 'jardins',
          paint: {
            'fill-color': '#74BD55',
            'fill-opacity': 1,
          },
        })

        // Aucun contour ni étiquette supplémentaire pour les jardins.

        // ====================================================
        // 4. PARKINGS
        // ====================================================

        map.addLayer({
          id: 'parkings-fill',
          type: 'fill',
          source: 'parkings',
          paint: {
            'fill-color': 'white',
            'fill-opacity': 1,
          },
        })

        map.addLayer({
          id: 'parkings-outline',
          type: 'line',
          source: 'parkings',
          paint: {
            'line-color': '#8D8D8D',
            'line-width': 1.13,
          },
        })

        // ====================================================
        // 5. BÂTIMENTS
        // ====================================================

        const couleurContourBatiment: maplibregl.ExpressionSpecification = [
          'match',
          ['get', 'teinte'],
          'beige', '#8C6D3C',
          'orange', '#9A4C17',
          'brun', '#4F2A22',
          'kaki', '#7A7448',
          'annexe', '#A99A3A',
          '#8C6D3C',
        ]

        map.addLayer({
          id: 'batiments-fill',
          type: 'fill',
          source: 'batiments',
          paint: {
            'fill-color': '#3A3A3A',
            'fill-opacity': 1,
          },
        })

        map.addLayer({
          id: 'batiments-outline',
          type: 'line',
          source: 'batiments',
          paint: {
            'line-color': couleurContourBatiment,
            'line-width': 0.95,
          },
        })

        // ====================================================
        // 6. BORDURES DES ROUTES
        // LIGNE BLANCHE EN TIRETS
        // ====================================================

        map.addLayer({
          id: 'bordures-routes-lines',
          type: 'line',
          source: 'bordures-routes',

          layout: {
            'line-cap': 'butt',
            'line-join': 'round',
          },

          paint: {
            'line-color': '#FFFFFF',
            'line-width': 2,
            'line-dasharray': [2, 2],
            'line-opacity': 1,
          },
        })

        // ====================================================
        // 7. LIMITES
        // ====================================================

        map.addLayer({
          id: 'limites-lines',
          type: 'line',
          source: 'limites',
          paint: {
            'line-color': 'black',
            'line-width': 2.65,
            'line-opacity': 1,
          },
        })

        // ====================================================
        // 8. ITINÉRAIRES EXISTANTS
        // ====================================================

        map.addLayer({
          id: 'itineraires-lines',
          type: 'line',
          source: 'itineraires',

          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },

          paint: {
            'line-color': '#2563eb',
            'line-width': 2.5,
            'line-opacity': 0.1,
          },
        })

        // ====================================================
        // 9. SERVICES
        // ====================================================

        map.addLayer({
          id: 'services-circles',
          type: 'circle',
          source: 'services',
          paint: {
            'circle-radius': 5,
            'circle-color': 'blue',
            'circle-stroke-color': 'white',
            'circle-stroke-width': 1,
          },
        })

        map.addLayer({
          id: 'services-labels',
          type: 'symbol',
          source: 'services',

          layout: {
            'text-field': [
              'coalesce',
              ['get', 'nom'],
              ['get', 'abr'],
              'Service',
            ],
            'text-anchor': 'left',
            'text-offset': [0.8, 0],
            'text-size': 9,
            'text-allow-overlap': false,
          },

          paint: {
            'text-color': '#393939',
            'text-halo-color': '#E8E8D8',
            'text-halo-width': 1.5,
          },
        })

        // ====================================================
        // ITINÉRAIRE DU SERVICE SÉLECTIONNÉ
        // ====================================================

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

        map.addLayer({
          id: 'itineraire-selectionne-line',
          type: 'line',
          source: 'itineraire-selectionne',

          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },

          paint: {
            'line-color': '#ef4444',
            'line-width': 6,
            'line-opacity': 1,
          },
        })

        // ====================================================
        // POPUPS
        // ====================================================

        const afficherPopup = (
          event: maplibregl.MapMouseEvent,
          layerId: string,
        ) => {
          const features = map.queryRenderedFeatures(event.point, {
            layers: [layerId],
          })

          const feature = features[0]

          if (!feature?.properties) return

          const properties = feature.properties

          const nom =
            properties.nom ||
            properties.abr ||
            properties.numero ||
            properties.type ||
            properties.categorie ||
            'Information non disponible'

          const details = [
            String(nom),
            properties.niveau
              ? `Niveau : ${properties.niveau}`
              : '',
            properties.nb_etages
              ? `Nombre d'étages : ${properties.nb_etages}`
              : '',
          ]
            .filter(Boolean)
            .join('\n')

          new maplibregl.Popup({
            closeButton: true,
            closeOnClick: true,
          })
            .setLngLat(event.lngLat)
            .setText(details)
            .addTo(map)
        }

        // Popups bâtiments
        map.on('click', 'batiments-fill', (event) => {
          afficherPopup(event, 'batiments-fill')
        })

        // Popups enceinte
        map.on('click', 'enceinte-fill', (event) => {
          afficherPopup(event, 'enceinte-fill')
        })

        // Popups routes
        map.on('click', 'routes-fill', (event) => {
          afficherPopup(event, 'routes-fill')
        })

        // Popups jardins
        map.on('click', 'jardins-fill', (event) => {
          afficherPopup(event, 'jardins-fill')
        })

        // Popups parkings
        map.on('click', 'parkings-fill', (event) => {
          afficherPopup(event, 'parkings-fill')
        })

        // Popups services
        map.on('click', 'services-circles', (event) => {
          afficherPopup(event, 'services-circles')
        })

        // Popups itinéraires
        map.on('click', 'itineraires-lines', (event) => {
          afficherPopup(event, 'itineraires-lines')
        })

        // ====================================================
        // CURSEUR INTERACTIF
        // ====================================================

        const interactiveLayers = [
          'batiments-fill',
          'enceinte-fill',
          'routes-fill',
          'jardins-fill',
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

      destinationMarkerRef.current?.remove()
      destinationMarkerRef.current = null

      map.remove()
      mapRef.current = null
    }
  }, [])

  // ==========================================================
  // CHARGEMENT DE L'ITINÉRAIRE DU SERVICE SÉLECTIONNÉ
  // ==========================================================

  useEffect(() => {
    const map = mapRef.current

    if (!map || !mapReady) return

    const routeSource = map.getSource(
      'itineraire-selectionne',
    ) as maplibregl.GeoJSONSource | undefined

    if (!routeSource) return

    // Aucun service sélectionné
    if (serviceId === null || serviceId === undefined) {
      routeSource.setData(EMPTY_ROUTE)

      destinationMarkerRef.current?.remove()
      destinationMarkerRef.current = null

      return
    }

    const selectedServiceId = serviceId
    const controller = new AbortController()

    // Effacer l'ancien itinéraire
    routeSource.setData(EMPTY_ROUTE)

    // Supprimer l'ancien marqueur
    destinationMarkerRef.current?.remove()
    destinationMarkerRef.current = null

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

        const coordinates = resultat.geometry.coordinates

        if (coordinates.length === 0) return

        // Dernier point = destination
        const destination = coordinates[
          coordinates.length - 1
        ] as [number, number]

        const destinationElement = creerIconeDestination()

        const marker = new maplibregl.Marker({
          element: destinationElement,
          anchor: 'bottom',
        })
          .setLngLat(destination)
          .setPopup(
            new maplibregl.Popup({
              offset: 35,
              closeButton: false,
            }).setText(
              `${resultat.service_nom} - Destination`,
            ),
          )
          .addTo(map)

        destinationMarkerRef.current = marker

        // Ajuster la carte à l'itinéraire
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
            "Impossible de récupérer cet itinéraire :",
            error,
          )

          routeSource.setData(EMPTY_ROUTE)

          destinationMarkerRef.current?.remove()
          destinationMarkerRef.current = null
        }
      }
    }

    chargerItineraire()

    return () => {
      controller.abort()
    }
  }, [serviceId, mapReady])

  // ==========================================================
  // AFFICHAGE
  // ==========================================================

  return (
    <div
      ref={mapContainer}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 300,
        backgroundColor: '#E8E8D8',
      }}
    />
  )
}

export default CarteHopital
