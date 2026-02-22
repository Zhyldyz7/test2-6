import { Layout, Tabs, Badge, theme } from 'antd'
import { PokemonList } from './PokemonList'
import { BattleArena } from './BattleArena'
import { usePokemonStore } from './store'
import './App.css'

const { Header, Content } = Layout

function App() {
  const { caught } = usePokemonStore()
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  const items = [
    {
      key: 'list',
      label: 'Покедекс',
      children: <PokemonList />,
    },
    {
      key: 'arena',
      label: (
        <Badge count={caught.length} size="small" offset={[8, 0]}>
          <span>Боевая арена</span>
        </Badge>
      ),
      children: <BattleArena />,
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          color: 'white',
          fontSize: 20,
          fontWeight: 600,
        }}
      >
        PokéArena
      </Header>
      <Content style={{ padding: '24px', background: colorBgContainer }}>
        <Tabs defaultActiveKey="list" items={items} />
      </Content>
    </Layout>
  )
}

export default App
