import { PerronProvider } from '@mylder/perron'
import StopScreen from './StopScreen'

export default function App() {
  return (
    <PerronProvider locale="en">
      <StopScreen />
    </PerronProvider>
  )
}
