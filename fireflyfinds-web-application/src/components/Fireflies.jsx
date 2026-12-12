// Fireflies.jsx - decorative glowing dots that drift slowly in the background.
// They are only decoration: they carry no information and ignore clicks and taps.

// A random number between min and max
function random(min, max) {
    return min + Math.random() * (max - min)
  }
  
  // Build the list of fireflies ONCE, when the page first loads (outside the component),
  // so they keep the same positions instead of jumping every time React redraws.
  // Array.from({ length: 16 }, ...) makes a list of 16 items, one per firefly.
  const FIREFLIES = Array.from({ length: 16 }, (_, index) => ({
    id: index,
    left: random(2, 98),        // start position, % across the screen
    top: random(5, 95),         // start position, % down the screen
    size: random(4, 9),         // dot size in pixels
    duration: random(16, 30),   // seconds for one full drift: slow and calm
    delay: random(-20, 0),      // a negative delay starts each one part-way through, so they don't all begin together
    x: random(-8, 8),           // how far it drifts sideways (vw = % of screen width)
    y: random(-10, 10),         // how far it drifts up or down (vh = % of screen height)
  }))
  
  function Fireflies() {
    return (
      // aria-hidden hides the decoration from screen readers
      <div className="fireflies" aria-hidden="true">
        {/* map turns each firefly in the list into a dot */}
        {FIREFLIES.map((fly) => (
          <span
            key={fly.id}
            className="firefly"
            style={{
              left: `${fly.left}%`,
              top: `${fly.top}%`,
              width: `${fly.size}px`,
              height: `${fly.size}px`,
              // CSS variables: the CSS animation reads these values for each dot
              '--duration': `${fly.duration}s`,
              '--delay': `${fly.delay}s`,
              '--x': `${fly.x}vw`,
              '--y': `${fly.y}vh`,
            }}
          />
        ))}
      </div>
    )
  }
  
  export default Fireflies