// Home.jsx - the welcome page: what Firefly Finds is, where to start, how it works.
import { Link } from 'react-router-dom'

// The three "how it works" steps. Kept in a list so the cards are built with map.
const STEPS = [
  {
    title: '1. Post it',
    text: 'A finder posts the item with a photo and a short description, and gets a private code.',
  },
  {
    title: '2. Claim it',
    text: 'An owner finds it on the board and describes a detail only the true owner would know.',
  },
  {
    title: '3. Approve it',
    text: 'The finder enters their private code, checks the claim and approves it.',
  },
]

function Home() {
  return (
    <div className="home">
      <title>Firefly Finds - Home</title>

      {/* alt="" because the heading beside it already says the name */}
      <img src="/firefly-finds-logo.svg" alt="" className="home-logo" />

      <h1>Firefly Finds</h1>
      <p className="home-tagline">A glowing lost and found for kids' camps.</p>
      <p>
        Found something? Post it here. Lost something? Look on the board and claim it.
      </p>

      {/* The two main actions */}
      <div className="home-actions">
        <Link to="/post" className="glow-button home-button">
          Post a found item
        </Link>
        <Link to="/board" className="outline-link home-button">
          Browse found items
        </Link>
      </div>

      <h2>How it works</h2>
      <div className="steps-grid">
        {/* map turns each step into a card */}
        {STEPS.map((step) => (
          <article key={step.title} className="step-card">
            <h3 className="step-title">{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </div>

      <p className="form-note">
        Your privacy matters. We never show children's names, faces or contact details.
      </p>
    </div>
  )
}

export default Home