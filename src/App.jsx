import AppProviders from './app/providers';
import AppRouter from './app/router';
import './App.css';

export default function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
