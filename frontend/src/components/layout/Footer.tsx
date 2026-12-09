
import { HeartPulse } from 'lucide-react'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <HeartPulse size={20} />
          {/* <span>HOMI Navigation</span> */}
        </div>

        <p>
          Votre guide pour retrouver facilement les services du
          Centre Hospitalier de Soavinandriana.
        </p>

        <small>© {new Date().getFullYear()} HOMI Navigation. Tous droits réservés.</small>
      </div>
    </footer>
  )
}

export default Footer
