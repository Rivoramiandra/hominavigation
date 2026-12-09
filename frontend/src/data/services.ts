
export interface Service {
  id: string
  nom: string
  description: string
  batiment: string
  niveau: string
  porte: string
  categorie: string
}

export const services: Service[] = [
  {
    id: 'cardiologie',
    nom: 'Cardiologie',
    description: 'Service de consultation et de soins cardiovasculaires.',
    batiment: 'Non renseigné',
    niveau: 'Non renseigné',
    porte: 'Non renseigné',
    categorie: 'Consultation',
  },
  {
    id: 'laboratoire',
    nom: 'Laboratoire',
    description: 'Analyses médicales et examens biologiques.',
    batiment: 'Bâtiment A',
    niveau: '2e étage',
    porte: 'A-205',
    categorie: 'Analyse médicale',
  },
  {
    id: 'radiologie',
    nom: 'Radiologie',
    description: "Service d'imagerie médicale et examens radiologiques.",
    batiment: 'Non renseigné',
    niveau: 'Non renseigné',
    porte: 'Non renseigné',
    categorie: 'Imagerie médicale',
  },
  {
    id: 'consultation',
    nom: 'Consultation',
    description: "Accueil et consultation des patients.",
    batiment: 'Non renseigné',
    niveau: 'Non renseigné',
    porte: 'Non renseigné',
    categorie: 'Consultation',
  },
]
