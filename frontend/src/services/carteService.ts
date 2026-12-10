
import type {
  FeatureCollection,
  Geometry,
  GeoJsonProperties,
} from 'geojson'

// ============================================================
// CONFIGURATION API
// ============================================================

const API_URL = 'http://127.0.0.1:8000/api/services/carte/'

// ============================================================
// TYPES DES COUCHES GEOJSON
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
// RÉCUPÉRER LES DONNÉES CARTOGRAPHIQUES
// ============================================================

export async function getCarteGeoJSON(
  signal?: AbortSignal,
): Promise<CarteGeoJSON> {
  const response = await fetch(API_URL, { signal })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  const data = await response.json() as CarteGeoJSON

  console.log('Couches cartographiques récupérées :', data)

  return data
}
