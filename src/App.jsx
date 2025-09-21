import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom'

function HomePage() {
  const [pokemons, setPokemons] = useState([])
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    const savedFavorites = localStorage.getItem('pokemonFavorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('pokemonFavorites', JSON.stringify(favorites))
  }, [favorites])

  useEffect(() => {
    fetch('https://pokeapi.co/api/v2/pokemon?limit=12')
      .then(response => response.json())
      .then(data => {
        setPokemons(data.results)
        setLoading(false)
      })
      .catch(error => {
        console.log('fel: ', error)
        setLoading(false)
      })
  }, [])

  const toggleFavorite = (pokemonName) => {
    if (favorites.includes(pokemonName)) {
      setFavorites(favorites.filter(name => name !== pokemonName))
    } else {
      setFavorites([...favorites, pokemonName])
    }
  }

  if (loading) {
    return <div><h1>Laddar Pokemon...</h1></div>
  }

  if (pokemons.length === 0 && !loading) {
    return <div><h1>Inga Pokemon hittades</h1></div>
  }

  return (
    <div>
      <h1>Pokemon Lista</h1>
      <p>Du har {favorites.length} favoriter</p>

      <div className="pokemon-grid">

        {pokemons.map((pokemon, index) => (
          <div key={pokemon.name} className="pokemon-card">
            <img
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${index + 1}.png`}
              alt={pokemon.name}
              width="80"
              height="80"
            />
            <div>
              <h3>{pokemon.name}</h3>
              <Link to={`/pokemon/${pokemon.name}`}>
                <button style={{ margin: '5px', padding: '8px' }}>
                  Se detaljer
                </button>
              </Link>
              <button
                onClick={() => toggleFavorite(pokemon.name)}
                style={{
                  padding: '8px 15px',
                  backgroundColor: favorites.includes(pokemon.name) ? 'red' : 'gray',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  margin: '5px'
                }}
              >
                {favorites.includes(pokemon.name) ? '\u2764\uFE0F' : '\u{1F90D}'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PokemonDetail() {
  const { name } = useParams()
  const [pokemon, setPokemon] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)
      .then(response => response.json())
      .then(data => {
        setPokemon(data)
        setLoading(false)
      })
      .catch(error => {
        console.log('fel: ', error)
        setLoading(false)
      })
  }, [name])

  if (loading) {
    return <div><h1>Laddar {name}...</h1></div>
  }

  if (!pokemon) {
    return <div><h1>Pokemon hittades inte!</h1></div>
  }

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <button onClick={() => navigate('/')} style={{ marginBottom: '20px' }}>
        Tillbaka
      </button>
      <img
        src={pokemon.sprites.front_default}
        alt={pokemon.name}
        width="200"
        height="200"
      />

      <h1 style={{ textTransform: 'capitalize' }}>{pokemon.name}</h1>
      <p><strong>Höjd:</strong> {pokemon.height / 10} m</p>
      <p><strong>vikt:</strong>{pokemon.weight} kg</p>
      <p><strong>ID:</strong> #{pokemon.id}</p>

      <h3>Typer:</h3>
      {pokemon.types.map(type => (
        <span key={type.type.name} style={{
          backgroundColor: 'blue',
          color: 'white',
          padding: '5px 10px',
          margin: '2px',
          borderRadius: '5px'
        }}>
          {type.type.name}
        </span>
      ))}
    </div>
  )
}

function Navigation() {
  return (
    <nav style={{ padding: '20px', borderBottom: '2px solid #ccc' }}>
      <Link to="/" style={{ margin: '10px', fontSize: '18px' }}>Hem</Link>
      <Link to="/favorites" style={{ margin: '10px', fontSize: '18px' }}>Favoriter</Link>
    </nav>
  )
}

function FavoritesPage() {
  const [favorites, setFavorites] = useState([])

  useEffect(() => {
    const savedFavorites = localStorage.getItem('pokemonFavorites')
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites))
    }
  }, [])

  const removeFavorite = (pokemonName) => {
    const updatedFavorites = favorites.filter(name => name !== pokemonName)
    setFavorites(updatedFavorites)
    localStorage.setItem('pokemonFavorites', JSON.stringify(updatedFavorites))
  }

  if (favorites.length === 0) {
    return (
      <div style={{ padding: '20px' }}>
        <h1>Mina Favoriter</h1>
        <p>Du har inga favoriter än. Gå till<Link to="/">hemsidan</Link> för att lägga till favoriter</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1>Mina Favoriter({favorites.length})</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: window.innerWidth < 768 ? '1fr' : 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '15px',
        marginTop: '20px'
      }}>
        {favorites.map(pokemonName => (
          <div key={pokemonName} style={{
            border: '2px solid #ddd',
            padding: '15px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>

            <h3 style={{ textTransform: 'capitalize', margin: '10px 0' }}>
              {pokemonName}
            </h3>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <Link to={`/pokemon/${pokemonName}`}>
                <button style={{
                  padding: '8px 15px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px'
                }}>
                  se detaljer
                </button>
              </Link>

              <button
                onClick={() => removeFavorite(pokemonName)}
                style={{
                  padding: '8px 15px',
                  backgroundColor: '#dc3545',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px'
                }}
              >
                Ta bort
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>404 - Sidan hittades inte</h1>
      <Link to="/">Gå hem</Link>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <div style={{
        padding: '20px',
        maxWidth:'1200px',
        margin:'0 auto',
        width:'100%'
      }}>
        <Navigation />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pokemon/:name" element={<PokemonDetail />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
export default App