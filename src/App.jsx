import { lazy, Suspense } from 'react'
import { BrowserRouter, HashRouter, Navigate, Routes, Route, useSearchParams } from 'react-router-dom'
import Layout from './components/Layout'
import PageLoader from './components/PageLoader'

// Sur le web, `BrowserRouter` donne des URL propres, à condition qu'un serveur réécrive
// les chemins inconnus vers index.html — ce que fait GitHub Pages via le fallback 404.
// La coquille Tauri, elle, sert des fichiers : demander /pokedex n'y renvoie rien, donc
// un rafraîchissement casserait. Le mode bureau passe par le fragment.
const desktop = import.meta.env.VITE_DESKTOP === true || import.meta.env.VITE_DESKTOP === 'true'
const Router = desktop ? HashRouter : BrowserRouter

const AccueilPage = lazy(() => import('./pages/AccueilPage'))
const IndexPage = lazy(() => import('./pages/IndexPage'))
const HabitatPage = lazy(() => import('./pages/HabitatPage'))
const ObjetsPage = lazy(() => import('./pages/ObjetsPage'))
const PokedexPage = lazy(() => import('./pages/PokedexPage'))
const FichePokemonPage = lazy(() => import('./pages/FichePokemonPage'))
const ObjetPage = lazy(() => import('./pages/ObjetPage'))
const MethodesPage = lazy(() => import('./pages/MethodesPage'))
const RecettesPage = lazy(() => import('./pages/RecettesPage'))
const ConstructionPage = lazy(() => import('./pages/ConstructionPage'))
const InspirationsPage = lazy(() => import('./pages/InspirationsPage'))
const IlesDeRevePage = lazy(() => import('./pages/IlesDeRevePage'))
const EvenementsPage = lazy(() => import('./pages/EvenementsPage'))
const TendancesPage = lazy(() => import('./pages/TendancesPage'))

/**
 * L'ancienne page Villes, fondue dans le Pokédex : ses liens (favoris, fil d'Ariane d'une
 * ancienne version) mènent au Pokédex groupé par ville, sur la même ville s'il y en avait une.
 */
function RedirectionVilles() {
  const [params] = useSearchParams()
  const ville = params.get('ville')
  return <Navigate replace to={`/pokedex?grouper=ville${ville ? `&ville=${encodeURIComponent(ville)}` : ''}`} />
}

function App() {
  return (
    <Router basename={desktop ? undefined : import.meta.env.BASE_URL}>
      <Suspense fallback={<PageLoader message="Chargement…" />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<AccueilPage />} />
            <Route path="preferences" element={<IndexPage />} />
            <Route path="habitat" element={<HabitatPage />} />
            <Route path="villes" element={<RedirectionVilles />} />
            <Route path="objets" element={<ObjetsPage />} />
            <Route path="methodes" element={<MethodesPage />} />
            <Route path="recettes" element={<RecettesPage />} />
            <Route path="iles-de-reve" element={<IlesDeRevePage />} />
            <Route path="pokedex" element={<PokedexPage />} />
            <Route path="pokedex/:nom" element={<FichePokemonPage />} />
            <Route path="evenements" element={<EvenementsPage />} />
            <Route path="objet/:nom" element={<ObjetPage />} />
            <Route path="construction" element={<ConstructionPage />} />
            <Route path="inspirations" element={<InspirationsPage />} />
            <Route path="tendances" element={<TendancesPage />} />
            <Route path="*" element={<AccueilPage />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  )
}

export default App
