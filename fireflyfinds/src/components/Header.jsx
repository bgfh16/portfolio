// Import useState (to remember whether the phone menu is open)
import { useState } from 'react'
// Import the two link components that React Router gives us
import { Link, NavLink } from 'react-router-dom'

// The Header: shown at the top of every page.
// It holds the app name and the navigation menu.
function Header() {
  // true while the phone menu is open, false while it is closed
  const [menuOpen, setMenuOpen] = useState(false)

  // Closes the menu. Used when a link is clicked, so the menu doesn't stay open on the next page
  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      {/* The app name. Clicking it goes back to the home page */}
      <Link to="/" className="site-title" onClick={closeMenu}>
        {/* The logo icon from the public folder. alt="" because the app name beside it already says it */}
        <img src="/firefly-finds-logo.svg" alt="" className="site-logo" />
        Firefly Finds
      </Link>

      {/* The menu button. CSS only shows it on small screens */}
      <button
        type="button"
        className="menu-button"
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? '✕ Close' : '☰ Menu'}
      </button>

      {/* The navigation menu. On phones it is hidden until the menu button opens it */}
      <nav id="site-nav" className={menuOpen ? 'site-nav site-nav-open' : 'site-nav'}>
        {/* "end" stops the Home link counting as current on every page */}
        <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
        <NavLink to="/board" onClick={closeMenu}>Found Items</NavLink>
        <NavLink to="/post" onClick={closeMenu}>Post an Item</NavLink>
        <NavLink to="/review" onClick={closeMenu}>Review Claims</NavLink>
        <NavLink to="/claim-status" onClick={closeMenu}>Claim Status</NavLink>
      </nav>
    </header>
  )
}

export default Header