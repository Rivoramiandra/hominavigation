
import type {
  FeatureCollection,
  Geometry,
  GeoJsonProperties,
  LineString,
} from 'geojson'

import type { Service, ServiceAPI } from '../types'


const API_URL = 'http://127.0.0.1:8000/api'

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


  return services
}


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

  return data
}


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
