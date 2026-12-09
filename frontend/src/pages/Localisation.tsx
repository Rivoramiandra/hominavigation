
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'

import {
  MapPin,
  Building2,
  Layers,
  DoorOpen,
  ArrowLeft,
} from 'lucide-react'

import CarteHopital from '../components/maps/CarteHopital'
import { getServices } from '../services/serviceService'
import type { Service } from '../types/index'

function Localisation() {
  const { id } = useParams<{ id: string }>()

  const [service, setService] = useState<Service | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadService() {
      try {
        setLoading(true)
        setError('')

        const services = await getServices(controller.signal)

        const selectedService = services.find(
          (item) => item.id === id
        )

        if (!controller.signal.aborted) {
          setService(selectedService ?? null)
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            'Impossible de récupérer les informations du service.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    if (id) {
      loadService()
    } else {
      setService(null)
      setLoading(false)
    }

    return () => {
      controller.abort()
    }
  }, [id])

  // ==========================================================
  // CHARGEMENT
  // ==========================================================

  if (loading) {
    return (
      <div className="location-status">
        Chargement du service...
      </div>
    )
  }

  // ==========================================================
  // ERREUR OU SERVICE INTROUVABLE
  // ==========================================================

  if (error || !service) {
    return (
      <div className="location-status">
        <h2>
          {error ? 'Erreur de chargement' : 'Service introuvable'}
        </h2>

        <p>
          {error || "Ce service n'existe pas dans notre répertoire."}
        </p>

        <Link to="/recherche">
          Retour aux services
        </Link>
      </div>
    )
  }

  // ==========================================================
  // AFFICHAGE DE LA LOCALISATION
  // ==========================================================

  return (
    <main className="location-page">

      {/* Carte hospitalière et itinéraire */}
      <section className="location-map">
        <CarteHopital serviceId={Number(service.id)} />
      </section>

      {/* Informations flottantes */}
      <div className="location-overlay">

        <Link to="/recherche" className="location-back">
          <ArrowLeft size={17} />
          Retour
        </Link>

        <article className="location-info-card">

          <div className="location-card-heading">

            <div className="location-pin-icon">
              <MapPin size={22} />
            </div>

            <div>
              <span className="location-eyebrow">
                LOCALISATION DU SERVICE
              </span>

              <h1>{service.nom}</h1>
            </div>

          </div>

          <p className="location-description">
            {service.description ||
              'Retrouvez la localisation de ce service sur le plan de l’hôpital.'}
          </p>

          <div className="location-divider" />

          <div className="location-details">

            <div className="location-detail">
              <div className="location-detail-icon">
                <Building2 size={19} />
              </div>

              <div>
                <small>Bâtiment</small>
                <strong>{service.batiment || 'Non renseigné'}</strong>
              </div>
            </div>

            <div className="location-detail">
              <div className="location-detail-icon">
                <Layers size={19} />
              </div>

              <div>
                <small>Étage</small>
                <strong>{service.niveau || 'Non renseigné'}</strong>
              </div>
            </div>

            <div className="location-detail">
              <div className="location-detail-icon">
                <DoorOpen size={19} />
              </div>

              <div>
                <small>Porte</small>
                <strong>{service.porte || 'Non renseignée'}</strong>
              </div>
            </div>

          </div>

          <div className="location-map-hint">
            <MapPin size={15} />
            <span>Localisation sur le plan hospitalier</span>
          </div>

        </article>
      </div>
    </main>
  )
}

export default Localisation
