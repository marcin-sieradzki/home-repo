import { useEffect, useState } from 'react'
import {
  Button, Section, Segment, SegmentedControl, Surface, Switch, Text, Toast,
} from '@mylder/perron'
import { DepartureRow } from '@mylder/perron/patterns'

const modes = ['All', 'Metro', 'S-tog', 'Bus']
const minute = 60_000
const clock = new Intl.DateTimeFormat('da-DK', {
  timeZone: 'Europe/Copenhagen', hour: '2-digit', minute: '2-digit',
})

function timeAt(timestamp: number) {
  return clock.format(timestamp).replace('.', ':')
}

// Sample departures repeat so the board stays populated as the clock advances.
const departures = [
  { mode: 'Metro', line: 'm2', lineName: 'M2', destination: 'Lufthavnen', minutes: 2, stepFree: true },
  { mode: 'S-tog', line: 'a', lineName: 'A', destination: 'Hillerød', minutes: 4, stepFree: false, delay: 2 },
  { mode: 'Bus', line: 'bus', lineName: '5C', destination: 'Husum Torv', minutes: 5, stepFree: true },
  { mode: 'Metro', line: 'm1', lineName: 'M1', destination: 'Vestamager', minutes: 7, stepFree: true },
  { mode: 'Bus', line: 'bus', lineName: '350S', destination: 'Ballerup St.', minutes: 9, stepFree: false, cancelled: true },
  { mode: 'S-tog', line: 'b', lineName: 'B', destination: 'Farum', minutes: 12, stepFree: true },
] as const

export default function StopScreen() {
  const [mode, setMode] = useState('All')
  const [stepFree, setStepFree] = useState(false)
  const [favourite, setFavourite] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [start] = useState(Date.now)
  const [now, setNow] = useState(start)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const cycle = 15 * minute
  const rows = departures
    .filter(row => (mode === 'All' || row.mode === mode) && (!stepFree || row.stepFree))
    .map(row => ({
      ...row,
      remaining: (row.minutes * minute - (now - start) % cycle + cycle) % cycle,
    }))
    .sort((a, b) => a.remaining - b.remaining)

  return (
    <Surface variant="opaque" render={<main />} className="stop" aria-labelledby="stop-name">
      <Text variant="heading-lg" render={<h1 id="stop-name" />}>Nørreport St.</Text>
      <SegmentedControl aria-label="Mode" value={mode} onChange={(_, value) => setMode(value)}>
        {modes.map(name => <Segment key={name} value={name}>{name}</Segment>)}
      </SegmentedControl>
      <Text variant="label" render={<label />} className="access">
        Only step-free access
        <Switch checked={stepFree} onChange={(_, value) => setStepFree(value)} />
      </Text>
      <Section title="Departures" slotProps={{ title: { render: <h2 />, id: 'departures' } }}>
        <ul className="departures" aria-labelledby="departures">
          {rows.map(row => {
            const expected = now + row.remaining
            const delay = 'delay' in row ? row.delay : 0
            return (
              <li key={row.lineName}>
                <DepartureRow
                  variant="estimated"
                  line={row.line}
                  lineName={row.lineName}
                  destination={row.destination}
                  countdown={row.remaining / 1000}
                  time={timeAt(expected - delay * minute)}
                  expected={timeAt(expected)}
                  delay={delay}
                  cancelled={'cancelled' in row && row.cancelled}
                />
              </li>
            )
          })}
        </ul>
      </Section>
      <Button
        color="brand"
        fullWidth
        selected={favourite}
        onSelectedChange={(_, selected) => {
          setFavourite(selected)
          setConfirmed(true)
        }}
      >
        Add to favourites
      </Button>
      <Toast color="success" open={confirmed} onClose={() => setConfirmed(false)}>
        {favourite ? 'Nørreport St. added to favourites' : 'Nørreport St. removed from favourites'}
      </Toast>
    </Surface>
  )
}
