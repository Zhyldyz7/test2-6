import { useMemo, useState } from 'react'
import { Card, Select, Typography, Row, Col, Tag } from 'antd'
import { usePokemonStore } from './store'

const { Title, Text } = Typography

function calculateScore(pokemon) {
  if (!pokemon) return 0
  const statsSum = pokemon.stats.reduce((sum, s) => sum + (s.base || 0), 0)
  const weightFactor = pokemon.weight || 0
  const heightFactor = pokemon.height || 0
  const baseExp = pokemon.baseExperience || 0
  return statsSum * 2 + baseExp + Math.round((weightFactor + heightFactor) / 2)
}

export function BattleArena() {
  const { caught } = usePokemonStore()
  const [leftId, setLeftId] = useState(null)
  const [rightId, setRightId] = useState(null)

  const left = useMemo(() => caught.find((p) => p.id === leftId) || null, [caught, leftId])
  const right = useMemo(() => caught.find((p) => p.id === rightId) || null, [caught, rightId])

  const { winnerLabel, winner } = useMemo(() => {
    if (!left || !right || left.id === right.id) {
      return { winnerLabel: 'Выберите двух разных покемонов', winner: null }
    }

    const leftScore = calculateScore(left)
    const rightScore = calculateScore(right)

    if (leftScore === rightScore) {
      return { winnerLabel: 'Ничья по характеристикам', winner: null }
    }

    const isLeftWinner = leftScore > rightScore
    return {
      winnerLabel: `Побеждает ${isLeftWinner ? left.name : right.name}`,
      winner: isLeftWinner ? left : right,
    }
  }, [left, right])

  const options = caught.map((p) => ({
    label: p.name.charAt(0).toUpperCase() + p.name.slice(1),
    value: p.id,
  }))

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}>Боевая арена</Title>
      <Text type="secondary" style={{ display: 'block', marginBottom: 12 }}>
        Выберите двух покемонов из своей коллекции, чтобы сравнить их характеристики.
      </Text>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          <Text strong>Левый боец</Text>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder="Выберите покемона"
            options={options}
            value={leftId}
            onChange={setLeftId}
          />
        </Col>
        <Col xs={24} md={12}>
          <Text strong>Правый боец</Text>
          <Select
            style={{ width: '100%', marginTop: 8 }}
            placeholder="Выберите покемона"
            options={options}
            value={rightId}
            onChange={setRightId}
          />
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} md={12}>
          {left && (
            <Card
              title={left.name.charAt(0).toUpperCase() + left.name.slice(1)}
              cover={
                left.sprite ? (
                  <img
                    alt={left.name}
                    src={left.sprite}
                    style={{ objectFit: 'contain', height: 180, background: '#f5f5f5' }}
                  />
                ) : null
              }
            >
              <div style={{ marginBottom: 8 }}>
                {left.types.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
              {left.stats.map((s) => (
                <div key={s.name}>
                  <Text strong>{s.name}: </Text>
                  <Text>{s.base}</Text>
                </div>
              ))}
            </Card>
          )}
        </Col>
        <Col xs={24} md={12}>
          {right && (
            <Card
              title={right.name.charAt(0).toUpperCase() + right.name.slice(1)}
              cover={
                right.sprite ? (
                  <img
                    alt={right.name}
                    src={right.sprite}
                    style={{ objectFit: 'contain', height: 180, background: '#f5f5f5' }}
                  />
                ) : null
              }
            >
              <div style={{ marginBottom: 8 }}>
                {right.types.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </div>
              {right.stats.map((s) => (
                <div key={s.name}>
                  <Text strong>{s.name}: </Text>
                  <Text>{s.base}</Text>
                </div>
              ))}
            </Card>
          )}
        </Col>
      </Row>

      <Card>
        <Title level={4} style={{ marginBottom: 0 }}>
          {winnerLabel}
        </Title>
        {winner && (
          <Text type="secondary">
            Победитель выбирается по суммарным характеристикам (статы, опыт, рост и вес).
          </Text>
        )}
      </Card>
    </div>
  )
}

