import { PerronProvider } from '@mylder/perron'
import { StopScreen } from './StopScreen.tsx'

function App() {
  return (
    <PerronProvider>
      <StopScreen />
    </PerronProvider>
  )
}

export default App
