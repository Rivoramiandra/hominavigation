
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
// TYPES
// ============================================================

export interface CarteGeoJSON {
  batiments: FeatureCollection<Geometry, GeoJsonProperties>
  espaces_verts: FeatureCollection<Geometry, GeoJsonProperties>
  parkings: FeatureCollection<Geometry, GeoJsonProperties>
  services: FeatureCollection<Geometry, GeoJsonProperties>
  itineraires: FeatureCollection<Geometry, GeoJsonProperties>
}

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
    batiment: item.code_batiment ?? '',
    niveau: item.niveau ?? '',
    porte: '',
    categorie: '',
    geometry: item.geometry,
  }))

  console.log('Services transformés pour React :', services)

  return services
}

// ============================================================
// 2. RÉCUPÉRER LES DONNÉES GÉOGRAPHIQUES DE LA CARTE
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

  return response.json() as Promise<CarteGeoJSON>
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
