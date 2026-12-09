
import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'

import SearchBar from '../components/common/SearchBar'
import ServiceCard from '../components/common/ServiceCard'

import { getServices } from '../services/serviceService'
import type { Service } from '../types/index'

function Recherche() {
  const [searchParams] = useSearchParams()

  const query =
    searchParams.get('q')?.trim().toLowerCase() || ''

  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // ==========================================================
  // CHARGEMENT DES SERVICES
  // ==========================================================

  useEffect(() => {
    const controller = new AbortController()

    async function loadServices() {
      try {
        setLoading(true)
        setError('')

        const data = await getServices(controller.signal)

        if (controller.signal.aborted) return

        // Vérification des données reçues
        console.log('Services récupérés :', data)

        // Écarter les services sans identifiant valide
        const validServices = data.filter(
          (service) =>
            service.id !== undefined &&
            service.id !== null &&
            String(service.id).trim() !== '' &&
            service.id !== 'undefined'
        )

        console.log('Services avec identifiant valide :', validServices)

        setServices(validServices)

      } catch (err) {
        if (!controller.signal.aborted) {
          console.error(
            'Erreur chargement services :',
            err
          )

          setError(
            'Impossible de charger les services hospitaliers.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadServices()

    return () => {
      controller.abort()
    }
  }, [])

  // ==========================================================
  // FILTRAGE DES SERVICES
  // ==========================================================

  const filteredServices = services.filter((service) => {
    const searchableText = [
      service.nom,
      service.batiment,
      service.niveau,
      service.categorie,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    return searchableText.includes(query)
  })

  // ==========================================================
  // AFFICHAGE
  // ==========================================================

  return (
    <main className="search-page">

      {/* EN-TÊTE */}
      <div className="search-page-header">

        <Link to="/" className="back-link">
          <ArrowLeft size={18} />
          Retour à l'accueil
        </Link>

        <SearchBar
          large
          placeholder="Rechercher un service hospitalier..."
        />

      </div>

      {/* RÉSULTATS */}
      <section className="search-results">

        {/* CHARGEMENT */}
        {loading && (
          <p>Chargement des services...</p>
        )}

        {/* ERREUR */}
        {!loading && error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {/* AUCUN RÉSULTAT */}
        {!loading && !error && filteredServices.length === 0 && (
          <div className="empty-state">
            <Search size={32} />

            <h3>Aucun service trouvé</h3>

            <p>
              Essayez avec un autre nom de service.
            </p>
          </div>
        )}

        {/* LISTE DES SERVICES */}
        {!loading && !error && filteredServices.length > 0 && (
          <div className="services-list">

            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
              />
            ))}

          </div>
        )}

      </section>
    </main>
  )
}

export default Recherche
