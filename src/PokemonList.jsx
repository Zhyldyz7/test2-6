import { useEffect, useRef } from 'react'
import { List, Card, Button, Tag, Spin, Typography } from 'antd'
import { usePokemonStore } from './store'

const { Title, Text } = Typography

export function PokemonList() {
  const { pokemons, loading, hasMore, error, fetchNextPage, catchPokemon, caught } = usePokemonStore()
  const loaderRef = useRef(null)

  useEffect(() => {
    if (!pokemons.length) {
      fetchNextPage()
    }
  }, [pokemons.length, fetchNextPage])

  useEffect(() => {
    if (!loaderRef.current) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          fetchNextPage()
        }
      },
      { rootMargin: '200px' },
    )

    observer.observe(loaderRef.current)

    return () => {
      observer.disconnect()
    }
  }, [loaderRef, hasMore, loading, fetchNextPage])

  const isCaught = (id) => caught.some((p) => p.id === id)

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}>Список покемонов</Title>
      {error && (
        <Text type="danger" style={{ marginBottom: 16, display: 'block' }}>
          {error}
        </Text>
      )}
      <List
        grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
        dataSource={pokemons}
        renderItem={(pokemon) => (
          <List.Item key={pokemon.id}>
            <Card
              hoverable
              cover={
                pokemon.sprite ? (
                  <img
                    alt={pokemon.name}
                    src={pokemon.sprite}
                    style={{ objectFit: 'contain', height: 180, background: '#f5f5f5' }}
                  />
                ) : null
              }
              actions={[
                <Button
                  type={isCaught(pokemon.id) ? 'default' : 'primary'}
                  key="catch"
                  disabled={isCaught(pokemon.id)}
                  onClick={() => catchPokemon(pokemon)}
                >
                  {isCaught(pokemon.id) ? 'Пойман' : 'Поймать'}
                </Button>,
              ]}
            >
              <Card.Meta
                title={pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
                description={
                  <div>
                    <div style={{ marginBottom: 8 }}>
                      {pokemon.types.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                    <div>
                      {pokemon.stats.slice(0, 3).map((s) => (
                        <div key={s.name}>
                          <Text strong>{s.name}: </Text>
                          <Text>{s.base}</Text>
                        </div>
                      ))}
                    </div>
                  </div>
                }
              />
            </Card>
          </List.Item>
        )}
      />
      <div ref={loaderRef} style={{ textAlign: 'center', padding: 16 }}>
        {loading && <Spin />}
        {!hasMore && !loading && <Text type="secondary">Больше покемонов нет</Text>}
      </div>
    </div>
  )
}

