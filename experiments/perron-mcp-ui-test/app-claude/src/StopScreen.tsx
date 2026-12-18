import { useId, useState } from 'react'
import {
  Button,
  EmptyState,
  Section,
  Segment,
  SegmentedControl,
  Surface,
  Switch,
  Text,
  Toast,
} from '@mylder/perron'
import { DepartureRow, type DepartureRowProps } from '@mylder/perron/patterns'
import './StopScreen.css'

type Mode = 'metro' | 'stog' | 'bus'

interface Departure {
  id: string
  mode: Mode
  line: DepartureRowProps['line']
  lineName: string
  destination: string
  variant: NonNullable<DepartureRowProps['variant']>
  /** Timetabled time, HH:MM */
  time: string
  /** Minutes late, null when unknown */
  delay: number | null
  cancelled?: boolean
  platform?: string
  stepFree: boolean
}

const STOP_NAME = 'Nørreport St.'

// The screen's clock, in minutes after midnight (08:10). Sample data until a live feed is wired in.
const NOW = 8 * 60 + 10

const DEPARTURES: Departure[] = [
  { id: 'm-1', mode: 'metro', line: 'm2', lineName: 'M2', destination: 'Lufthavnen', variant: 'live', time: '08:12', delay: 0, platform: 'Platform 2', stepFree: true },
  { id: 'm-2', mode: 'metro', line: 'm1', lineName: 'M1', destination: 'Vestamager', variant: 'live', time: '08:13', delay: 4, platform: 'Platform 2', stepFree: true },
  { id: 'm-3', mode: 'metro', line: 'm1', lineName: 'M1', destination: 'Vanløse', variant: 'live', time: '08:14', delay: 0, platform: 'Platform 1', stepFree: true },
  { id: 'm-4', mode: 'metro', line: 'm2', lineName: 'M2', destination: 'Vanløse', variant: 'live', time: '08:16', delay: null, cancelled: true, platform: 'Platform 1', stepFree: true },
  { id: 'm-5', mode: 'metro', line: 'm2', lineName: 'M2', destination: 'Lufthavnen', variant: 'ageing', time: '08:18', delay: 0, platform: 'Platform 2', stepFree: true },
  { id: 'm-6', mode: 'metro', line: 'm1', lineName: 'M1', destination: 'Vestamager', variant: 'live', time: '08:19', delay: 0, platform: 'Platform 2', stepFree: true },
  { id: 'm-7', mode: 'metro', line: 'm1', lineName: 'M1', destination: 'Vanløse', variant: 'estimated', time: '08:21', delay: 0, platform: 'Platform 1', stepFree: true },

  { id: 's-1', mode: 'stog', line: 'b', lineName: 'B', destination: 'Høje Taastrup', variant: 'live', time: '08:12', delay: 0, platform: 'Track 2', stepFree: true },
  { id: 's-2', mode: 'stog', line: 'a', lineName: 'A', destination: 'Hillerød', variant: 'live', time: '08:13', delay: 6, platform: 'Track 1', stepFree: true },
  { id: 's-3', mode: 'stog', line: 'h', lineName: 'H', destination: 'Frederikssund', variant: 'live', time: '08:15', delay: 0, platform: 'Track 2', stepFree: false },
  { id: 's-4', mode: 'stog', line: 'c', lineName: 'C', destination: 'Klampenborg', variant: 'live', time: '08:16', delay: null, cancelled: true, platform: 'Track 1', stepFree: true },
  { id: 's-5', mode: 'stog', line: 'e', lineName: 'E', destination: 'Køge', variant: 'ageing', time: '08:18', delay: 1, platform: 'Track 2', stepFree: true },
  { id: 's-6', mode: 'stog', line: 'b', lineName: 'B', destination: 'Holte', variant: 'live', time: '08:20', delay: 0, platform: 'Track 1', stepFree: true },
  { id: 's-7', mode: 'stog', line: 'h', lineName: 'H', destination: 'Farum', variant: 'timetable-only', time: '08:21', delay: null, platform: 'Track 1', stepFree: false },
  { id: 's-8', mode: 'stog', line: 'a', lineName: 'A', destination: 'Køge', variant: 'live', time: '08:23', delay: 0, platform: 'Track 2', stepFree: true },

  { id: 'b-1', mode: 'bus', line: 'bus', lineName: '5C', destination: 'Husum Torv', variant: 'live', time: '08:11', delay: 0, stepFree: true },
  { id: 'b-2', mode: 'bus', line: 'bus', lineName: '6A', destination: 'Buddinge St.', variant: 'live', time: '08:13', delay: 5, stepFree: true },
  { id: 'b-3', mode: 'bus', line: 'bus', lineName: '14', destination: 'Valby St.', variant: 'live', time: '08:14', delay: 0, stepFree: false },
  { id: 'b-4', mode: 'bus', line: 'bus', lineName: '5C', destination: 'Lufthavnen', variant: 'estimated', time: '08:15', delay: 2, stepFree: true },
  { id: 'b-5', mode: 'bus', line: 'bus', lineName: '150S', destination: 'Kokkedal St.', variant: 'live', time: '08:17', delay: null, cancelled: true, stepFree: true },
  { id: 'b-6', mode: 'bus', line: 'bus', lineName: '6A', destination: 'Emdrupvej', variant: 'live', time: '08:19', delay: 0, stepFree: true },
  { id: 'b-7', mode: 'bus', line: 'bus', lineName: '14', destination: 'Emdrup Torv', variant: 'timetable-only', time: '08:20', delay: null, stepFree: false },
  { id: 'b-8', mode: 'bus', line: 'bus', lineName: '5C', destination: 'Husum Torv', variant: 'live', time: '08:22', delay: 0, stepFree: true },
]

const DEPARTURES_SHOWN = 6

function toMinutes(time: string) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

function toTime(minutes: number) {
  const h = Math.floor(minutes / 60) % 24
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

function expectedMinutes(d: Departure) {
  return toMinutes(d.time) + (d.delay ?? 0)
}

export function StopScreen() {
  const [mode, setMode] = useState<Mode>('metro')
  const [stepFreeOnly, setStepFreeOnly] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const switchId = useId()

  const departures = DEPARTURES.filter(
    (d) => d.mode === mode && (!stepFreeOnly || d.stepFree),
  ).slice(0, DEPARTURES_SHOWN)

  return (
    <main className="StopScreen">
      <Surface variant="opaque" className="StopScreen-panel">
        <header className="StopScreen-header">
          <Text variant="heading-lg" render={<h1 />}>
            {STOP_NAME}
          </Text>
          <Text variant="body-sm" emphasis="secondary">
            Metro, S-tog and bus
          </Text>
        </header>

        <SegmentedControl
          aria-label="Mode"
          value={mode}
          onChange={(_event, value) => {
            if (value) setMode(value as Mode)
          }}
        >
          <Segment value="metro">Metro</Segment>
          <Segment value="stog">S-tog</Segment>
          <Segment value="bus">Bus</Segment>
        </SegmentedControl>

        <div className="StopScreen-setting">
          <Text variant="label" render={<label htmlFor={switchId} />}>
            Only step-free access
          </Text>
          <Switch
            id={switchId}
            checked={stepFreeOnly}
            onChange={(_event, value) => setStepFreeOnly(value)}
          />
        </div>

        <Section title="Departures" slotProps={{ title: { render: <h2 /> } }}>
          {departures.length > 0 ? (
            <ul className="StopScreen-list">
              {departures.map((d) => (
                <li key={d.id}>
                  <DepartureRow
                    variant={d.variant}
                    line={d.line}
                    lineName={d.lineName}
                    destination={d.destination}
                    countdown={(expectedMinutes(d) - NOW) * 60}
                    time={d.time}
                    expected={d.delay === null ? undefined : toTime(expectedMinutes(d))}
                    delay={d.cancelled ? undefined : d.delay}
                    cancelled={d.cancelled}
                    platform={d.platform}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState role="status" title="No step-free departures in the next 15 min">
              Turn off “Only step-free access” to see every departure.
            </EmptyState>
          )}
        </Section>

        <Button color="brand" fullWidth onClick={() => setConfirmOpen(true)}>
          Add to favourites
        </Button>
      </Surface>

      <Toast
        color="success"
        title="Added to favourites"
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
      >
        {STOP_NAME} is now in your favourites.
      </Toast>
    </main>
  )
}
