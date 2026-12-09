
import type {
  FeatureCollection,
  Geometry,
  GeoJsonProperties,
} from 'geojson'

const API_URL = 'http://127.0.0.1:8000/api/services/carte/'

export interface CarteGeoJSON {
  batiments: FeatureCollection<Geometry, GeoJsonProperties>
  espaces_verts: FeatureCollection<Geometry, GeoJsonProperties>
  parkings: FeatureCollection<Geometry, GeoJsonProperties>
  services: FeatureCollection<Geometry, GeoJsonProperties>
}

export async function getCarteGeoJSON(
  signal?: AbortSignal,
): Promise<CarteGeoJSON> {
  const response = await fetch(API_URL, { signal })

  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }

  return response.json() as Promise<CarteGeoJSON>
}
