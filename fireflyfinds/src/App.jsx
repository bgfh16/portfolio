import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Home from './pages/Home'
import Board from './pages/Board'
import Post_Item from './pages/Post_Item'
import ReviewClaims from './pages/ReviewClaims'
import ItemDetail from './pages/ItemDetail'
import ClaimItem from './pages/ClaimItem'
import ClaimStatus from './pages/ClaimStatus'
import Footer from './components/Footer'
import Fireflies from './components/Fireflies'

// App is the shell of the whole site: the header, then the current page
function App() {
  // Are the fireflies on? It starts ON, unless the device has "reduce motion" turned on.
  // The function form of useState runs once, when the app first loads.
  const [firefliesOn, setFirefliesOn] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  return (
    <>
      {/* The drifting fireflies sit behind everything, on every page */}
      {firefliesOn && <Fireflies />}

      {/* The header sits outside Routes, so it appears on EVERY page */}
      <Header />

      {/* Only the content below the header changes from page to page */}
      <main className="site-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/board" element={<Board />} />
          <Route path="/post" element={<Post_Item />} />
          <Route path="/review" element={<ReviewClaims />} />
          <Route path="/item/:id" element={<ItemDetail />} />
          <Route path="/item/:id/claim" element={<ClaimItem />} />
          <Route path="/claim-status" element={<ClaimStatus />} />
        </Routes>
      </main>

      {/* The footer also sits outside Routes, so it appears on EVERY page, below the content */}
      <Footer
        firefliesOn={firefliesOn}
        onToggleFireflies={() => setFirefliesOn(!firefliesOn)}
      />
    </>
  )
}

export default App