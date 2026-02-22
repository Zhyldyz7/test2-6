import { create } from 'zustand'

const POKEMON_PAGE_SIZE = 20
const POKE_API_BASE = 'https://pokeapi.co/api/v2'

export const usePokemonStore = create((set, get) => ({
  pokemons: [],
  loading: false,
  hasMore: true,
  nextOffset: 0,
  error: null,
  caught: [],

  fetchNextPage: async () => {
    const { loading, hasMore, nextOffset } = get()
    if (loading || !hasMore) return

    set({ loading: true, error: null })

    try {
      const listRes = await fetch(
        `${POKE_API_BASE}/pokemon?limit=${POKEMON_PAGE_SIZE}&offset=${nextOffset}`,
      )
      if (!listRes.ok) {
        throw new Error('Failed to load pokemon list')
      }
      const listData = await listRes.json()

      const detailed = await Promise.all(
        listData.results.map(async (item) => {
          const detailRes = await fetch(item.url)
          if (!detailRes.ok) return null
          const detail = await detailRes.json()
          return {
            id: detail.id,
            name: detail.name,
            sprite: detail.sprites?.other?.['official-artwork']?.front_default || detail.sprites?.front_default,
            types: detail.types?.map((t) => t.type.name) || [],
            stats: detail.stats?.map((s) => ({
              name: s.stat.name,
              base: s.base_stat,
            })) || [],
            baseExperience: detail.base_experience ?? 0,
            height: detail.height,
            weight: detail.weight,
          }
        }),
      )

      const cleaned = detailed.filter(Boolean)

      set((state) => ({
        pokemons: [...state.pokemons, ...cleaned],
        nextOffset: nextOffset + POKEMON_PAGE_SIZE,
        hasMore: Boolean(listData.next),
      }))
    } catch (e) {
      console.error(e)
      set({ error: e.message || 'Failed to load pokemons' })
    } finally {
      set({ loading: false })
    }
  },

  catchPokemon: (pokemon) =>
    set((state) => {
      if (state.caught.find((p) => p.id === pokemon.id)) {
        return state
      }
      return { caught: [...state.caught, pokemon] }
    }),

  releasePokemon: (id) =>
    set((state) => ({
      caught: state.caught.filter((p) => p.id !== id),
    })),
}))

