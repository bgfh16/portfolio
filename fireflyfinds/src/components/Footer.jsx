// The Footer: shown at the bottom of every page.
// It holds the copyright line and the Fireflies On/Off switch.
// firefliesOn and onToggleFireflies come from App (props).
function Footer({ firefliesOn, onToggleFireflies }) {
  // getFullYear() gives the current year, so the footer never goes out of date
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <p>© {year} Firefly Finds. A glowing lost and found for kids' camps.</p>

      {/* The switch. aria-pressed tells screen readers whether it is on */}
      <button
        type="button"
        className="firefly-toggle"
        aria-pressed={firefliesOn}
        onClick={onToggleFireflies}
      >
        {/* The small dot: glowing when on, grey when off (decoration only) */}
        <span className="firefly-toggle-dot" aria-hidden="true" />
        Fireflies: {firefliesOn ? 'On' : 'Off'}
      </button>
    </footer>
  )
}

export default Footer