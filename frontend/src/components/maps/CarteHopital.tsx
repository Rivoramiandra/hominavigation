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

interface CarteHopitalProps {
  className?: string
  serviceId?: number | null
}

type RouteFeatureCollection = FeatureCollection<
  LineString,
  GeoJsonProperties
>

interface CarteGeoJSONWithPointsCles {
  batiments: GeoJSON.GeoJSON
  bordures_routes: GeoJSON.GeoJSON
  enceinte: GeoJSON.GeoJSON
  itineraires: GeoJSON.GeoJSON
  jardins: GeoJSON.GeoJSON
  limites: GeoJSON.GeoJSON
  parkings: GeoJSON.GeoJSON
  routes: GeoJSON.GeoJSON
  services: GeoJSON.GeoJSON
  points_cles?: GeoJSON.GeoJSON
}

const EMPTY_ROUTE: RouteFeatureCollection = {
  type: 'FeatureCollection',
  features: [],
}

const GLYPHS_URL =
  'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf'
const FONT_BOLD = ['Open Sans Bold']

const FILL_BATIMENT: maplibregl.ExpressionSpecification = [
  'match',
  ['get', 'teinte'],
  'beige', '#D9B77C',
  'orange', '#E8823A',
  'brun', '#8B4A3C',
  'kaki', '#C3BB85',
  'annexe', '#F0E27A',
  '#D9B77C',
]

type ImageDataLike = ImageData

function dessinerImage(
  largeur: number,
  hauteur: number,
  dessiner: (ctx: CanvasRenderingContext2D) => void,
): ImageDataLike {
  const canvas = document.createElement('canvas')
  canvas.width = largeur
  canvas.height = hauteur
  const ctx = canvas.getContext('2d')!
  dessiner(ctx)
  return ctx.getImageData(0, 0, largeur, hauteur)
}

const PR = 2

function ajouterImages(map: maplibregl.Map) {
  const add = (id: string, img: ImageDataLike) => {
    if (!map.hasImage(id)) map.addImage(id, img, { pixelRatio: PR })
  }

  const pas = 12
  add(
    'hachures-parking',
    dessinerImage(pas * PR, pas * PR, (ctx) => {
      const n = pas * PR
      ctx.strokeStyle = '#D0D0CA'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      for (const k of [-n, 0, n]) {
        ctx.moveTo(k, n)
        ctx.lineTo(k + n, 0)
      }
      ctx.stroke()
    }),
  )

  add(
    'pc-heliport',
    dessinerImage(30 * PR, 30 * PR, (ctx) => {
      const c = 15 * PR
      ctx.beginPath()
      ctx.arc(c, c, 13 * PR - 1, 0, Math.PI * 2)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.lineWidth = 1.9 * PR
      ctx.strokeStyle = '#4A4A4A'
      ctx.stroke()
    }),
  )

  add(
    'pc-vous-etes-ici',
    dessinerImage(24 * PR, 24 * PR, (ctx) => {
      ctx.strokeStyle = '#E02020'
      ctx.lineWidth = 3.78 * PR
      ctx.lineCap = 'butt'
      ctx.beginPath()
      ctx.moveTo(4 * PR, 4 * PR)
      ctx.lineTo(20 * PR, 20 * PR)
      ctx.moveTo(20 * PR, 4 * PR)
      ctx.lineTo(4 * PR, 20 * PR)
      ctx.stroke()
    }),
  )

  add(
    'pc-fleche',
    dessinerImage(24 * PR, 24 * PR, (ctx) => {
      ctx.strokeStyle = '#E02020'
      ctx.lineWidth = 3 * PR
      ctx.lineJoin = 'miter'
      ctx.lineCap = 'butt'
      ctx.beginPath()
      ctx.moveTo(6 * PR, 4 * PR)
      ctx.lineTo(19 * PR, 12 * PR)
      ctx.lineTo(6 * PR, 20 * PR)
      ctx.stroke()
    }),
  )
}

function CarteHopital({
  className,
  serviceId = null,
}: CarteHopitalProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)

  const destinationMarkerRef =
    useRef<maplibregl.Marker | null>(null)

  const [mapReady, setMapReady] = useState(false)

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

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: mapContainer.current,

      style: {
        version: 8,
        glyphs: GLYPHS_URL,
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

    map.setMaxBounds(null)

    map.addControl(
      new maplibregl.NavigationControl({
        showCompass: true,
        showZoom: true,
        visualizePitch: false,
      }),
      'top-right',
    )

    const controller = new AbortController()

    map.on('load', async () => {
      try {
        const data = (await getCarteGeoJSON(
          controller.signal,
        )) as CarteGeoJSONWithPointsCles

        if (controller.signal.aborted || !mapRef.current) return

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

        const pointsCles = data.points_cles
        if (pointsCles) {
          map.addSource('points-cles', {
            type: 'geojson',
            data: pointsCles,
          })
        }

        ajouterImages(map)

        map.addSource('itineraire-selectionne', {
          type: 'geojson',
          data: EMPTY_ROUTE,
        })

        map.addLayer({
          id: 'fond-carte',
          type: 'background',
          paint: {
            'background-color': '#E8E8D8',
          },
        })

        map.addLayer({
          id: 'enceinte-fill',
          type: 'fill',
          source: 'enceinte',
          paint: {
            'fill-color': '#7CC35E',
            'fill-opacity': 1,
          },
        })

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

        map.addLayer({
          id: 'jardins-fill',
          type: 'fill',
          source: 'jardins',
          paint: {
            'fill-color': '#74BD55',
            'fill-opacity': 1,
          },
        })

        map.addLayer({
          id: 'jardins-outline',
          type: 'line',
          source: 'jardins',
          paint: {
            'line-color': '#5FA844',
            'line-width': 0.57,
          },
        })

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
          id: 'batiments-ombre',
          type: 'fill',
          source: 'batiments',
          paint: {
            'fill-color': '#3A3A3A',
            'fill-opacity': 0.45,
            'fill-translate': [1.6, 1.6],
            'fill-translate-anchor': 'map',
          },
        })

        map.addLayer({
          id: 'batiments-fill',
          type: 'fill',
          source: 'batiments',
          paint: {
            'fill-color': FILL_BATIMENT,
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

        map.addLayer({
          id: 'parkings-fill',
          type: 'fill',
          source: 'parkings',
          paint: {
            'fill-color': '#E9E9E4',
            'fill-opacity': 1,
          },
        })

        map.addLayer({
          id: 'parkings-hachures',
          type: 'fill',
          source: 'parkings',
          paint: {
            'fill-pattern': 'hachures-parking',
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

        map.addLayer({
          id: 'parkings-labels',
          type: 'symbol',
          source: 'parkings',
          layout: {
            'text-field': ['to-string', ['coalesce', ['get', 'nom'], '']],
            'text-font': FONT_BOLD,
            'text-size': 9.3,
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': '#333333',
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 2.5,
          },
        })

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

        map.addLayer({
          id: 'limites-lines',
          type: 'line',
          source: 'limites',
          paint: {
            'line-color': '#1D1D1D',
            'line-width': 2.65,
            'line-opacity': 1,
          },
        })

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

        map.addLayer({
          id: 'services-circles',
          type: 'circle',
          source: 'services',
          paint: {
            'circle-radius': [
              'interpolate',
              ['linear'],
              ['zoom'],
              16, 2.5,
              18, 4.5,
              20, 7,
              22, 9,
            ],
            'circle-color': 'blue',
            'circle-stroke-color': 'white',
            'circle-stroke-width': [
              'interpolate',
              ['linear'],
              ['zoom'],
              16, 0.5,
              20, 1.5,
              22, 2,
            ],
          },
        })

        map.addLayer({
          id: 'services-labels',
          type: 'symbol',
          source: 'services',
          minzoom: 17.5,
          layout: {
            'text-field': [
              'step',
              ['zoom'],
              ['coalesce', ['get', 'abr'], ['get', 'nom'], 'Service'],
              19,
              ['coalesce', ['get', 'nom'], ['get', 'abr'], 'Service'],
            ],
            'text-font': FONT_BOLD,
            'text-size': [
              'interpolate',
              ['linear'],
              ['zoom'],
              17.5, 8,
              19, 10,
              21, 13,
            ],
            'text-max-width': 8,
            'text-variable-anchor': ['left', 'right', 'top', 'bottom'],
            'text-radial-offset': [
              'interpolate',
              ['linear'],
              ['zoom'],
              17.5, 0.6,
              21, 1,
            ],
            'text-justify': 'auto',
            'text-allow-overlap': false,
            'text-padding': 3,
          },
          paint: {
            'text-color': '#393939',
            'text-halo-color': '#E8E8D8',
            'text-halo-width': 1.5,
          },
        })

        if (pointsCles) {
          map.addLayer({
            id: 'points-cles',
            type: 'symbol',
            source: 'points-cles',
            layout: {
              'icon-image': [
                'match',
                ['get', 'type'],
                'heliport', 'pc-heliport',
                'vous_etes_ici', 'pc-vous-etes-ici',
                'sortie', 'pc-fleche',
                'entree', 'pc-fleche',
                'pc-fleche',
              ],
              'icon-rotate': [
                'match',
                ['get', 'type'],
                'entree', -60,
                0,
              ],
              'icon-rotation-alignment': 'map',
              'icon-allow-overlap': true,
              'text-field': [
                'case',
                ['==', ['get', 'type'], 'heliport'],
                ['to-string', ['get', 'libelle']],
                '',
              ],
              'text-font': FONT_BOLD,
              'text-size': 14.7,
              'text-anchor': 'center',
              'text-allow-overlap': true,
            },
            paint: {
              'text-color': '#4A4A4A',
            },
          })
        }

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
            closeButton: false,
            closeOnClick: true,
          })
            .setLngLat(event.lngLat)
            .setText(details)
            .addTo(map)
        }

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
          map.on('click', layerId, (event) => {
            afficherPopup(event, layerId)
          })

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
      const message = event.error?.message || ''
      if (message.includes('.pbf') || message.includes('glyph')) {
        return
      }
      console.error('Erreur MapLibre :', event.error)
    })

    return () => {
      controller.abort()
      setMapReady(false)

      destinationMarkerRef.current?.remove()
      destinationMarkerRef.current = null

      if (map.getStyle()) {
        map.remove()
      }
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !mapReady) return

    const routeSource = map.getSource(
      'itineraire-selectionne',
    ) as maplibregl.GeoJSONSource | undefined

    if (!routeSource) return

    if (serviceId === null || serviceId === undefined) {
      routeSource.setData(EMPTY_ROUTE)
      destinationMarkerRef.current?.remove()
      destinationMarkerRef.current = null
      return
    }

    const selectedServiceId = serviceId
    const controller = new AbortController()

    routeSource.setData(EMPTY_ROUTE)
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

        const bounds = new maplibregl.LngLatBounds(
          coordinates[0] as [number, number],
          coordinates[0] as [number, number],
        )

        coordinates.forEach((coordinate) => {
          bounds.extend(coordinate as [number, number])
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