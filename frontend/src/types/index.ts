
export interface ServiceAPI {
  fid: number
  nom: string | null
  code_batiment: string | null
  niveau: string | null
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  } | null
}

export interface Service {
  id: string
  nom: string
  description: string
  batiment: string
  niveau: string
  porte: string
  categorie: string
  geometry: ServiceAPI['geometry']
}
