
import type {
  FeatureCollection,
  Geometry,
  GeoJsonProperties,
  LineString,
} from 'geojson'

import type { Service, ServiceAPI } from '../types'

// ============================================================
// CONFIGURATION API
// ============================================================

const API_URL = 'http://127.0.0.1:8000/api'

// ============================================================
// TYPES DES COUCHES CARTOGRAPHIQUES
// ============================================================

export interface CarteGeoJSON {
  batiments: FeatureCollection<Geometry, GeoJsonProperties>

  bordures_routes: FeatureCollection<Geometry, GeoJsonProperties>

  enceinte: FeatureCollection<Geometry, GeoJsonProperties>

  itineraires: FeatureCollection<Geometry, GeoJsonProperties>

  jardins: FeatureCollection<Geometry, GeoJsonProperties>

  limites: FeatureCollection<Geometry, GeoJsonProperties>

  parkings: FeatureCollection<Geometry, GeoJsonProperties>

  routes: FeatureCollection<Geometry, GeoJsonProperties>

  services: FeatureCollection<Geometry, GeoJsonProperties>
}

// ============================================================
// TYPE DE LA RÉPONSE DE L'ITINÉRAIRE
// ============================================================

export interface ServiceItineraireResponse {
  success: boolean
  service_id: number
  service_nom: string
  distance_metres: number
  geometry: LineString
}

// ============================================================
// 1. RÉCUPÉRER LA LISTE DES SERVICES
// ============================================================

export async function getServices(
  signal?: AbortSignal,
): Promise<Service[]> {
  const response = await fetch(`${API_URL}/services/`, {
    signal,
  })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  const data: ServiceAPI[] = await response.json()

  console.log('Données brutes reçues de Django :', data)

  const services: Service[] = data.map((item) => ({
    id: String(item.fid),
    nom: item.nom ?? 'Service sans nom',
    description: '',
    batiment: item.abr ?? '',
    niveau: item.niveau ?? '',
    porte: '',
    categorie: '',
    geometry: item.geometry,
  }))

  console.log('Services transformés pour React :', services)

  return services
}

// ============================================================
// 2. RÉCUPÉRER LES 9 COUCHES DE LA CARTE
// ============================================================

export async function getCarteGeoJSON(
  signal?: AbortSignal,
): Promise<CarteGeoJSON> {
  const response = await fetch(`${API_URL}/services/carte/`, {
    signal,
  })

  if (!response.ok) {
    throw new Error(
      `Erreur lors du chargement de la carte : ${response.status}`,
    )
  }

  const data = await response.json() as CarteGeoJSON

  console.log('Couches cartographiques reçues :', {
    batiments: data.batiments?.features.length ?? 0,
    bordures_routes: data.bordures_routes?.features.length ?? 0,
    enceinte: data.enceinte?.features.length ?? 0,
    itineraires: data.itineraires?.features.length ?? 0,
    jardins: data.jardins?.features.length ?? 0,
    limites: data.limites?.features.length ?? 0,
    parkings: data.parkings?.features.length ?? 0,
    routes: data.routes?.features.length ?? 0,
    services: data.services?.features.length ?? 0,
  })

  return data
}

// ============================================================
// 3. RÉCUPÉRER L'ITINÉRAIRE D'UN SERVICE
// ============================================================

export async function getServiceItineraire(
  serviceId: number,
  signal?: AbortSignal,
): Promise<ServiceItineraireResponse> {
  const response = await fetch(
    `${API_URL}/services/${serviceId}/itineraire/`,
    { signal },
  )

  const data = await response.json()

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Impossible de récupérer l'itinéraire.",
    )
  }

  return data as ServiceItineraireResponse
}
