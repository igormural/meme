import { useGameState } from './hooks/useGameState';
import { NicheSelection } from './components/NicheSelection';
import { LocationSelection } from './components/LocationSelection';
import { Dashboard } from './components/Dashboard';
import { GameOver } from './components/GameOver';

function App() {
  const phase = useGameState((s) => s.phase);

  switch (phase) {
    case 'niche_selection':
      return <NicheSelection />;
    case 'location_selection':
      return <LocationSelection />;
    case 'playing':
      return <Dashboard />;
    case 'game_over':
      return <GameOver />;
    default:
      return <NicheSelection />;
  }
}

export default App;
