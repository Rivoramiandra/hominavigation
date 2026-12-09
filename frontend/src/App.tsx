
import { Routes, Route } from 'react-router-dom'

import Header from './components/layout/Header'
import Footer from './components/layout/Footer'

import Accueil from './pages/Accueil'
import Recherche from './pages/Recherche'
import Localisation from './pages/Localisation'
import CarteGenerale from './pages/CarteGenerale'

import './App.css'

function App() {
  return (
    <div className="app">
      <Header />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/recherche" element={<Recherche />} />
          <Route path="/services/:id" element={<Localisation />} />
          <Route path="/carte" element={<CarteGenerale />} />
        </Routes>
      </main>

      <Footer />
    </div>
  )
}

export default App
