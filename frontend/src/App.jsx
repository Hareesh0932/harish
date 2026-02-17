import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Tenants from './pages/Tenants';
import Maintenance from './pages/Maintenance';
import Pricing from './pages/Pricing';
import ErrorBoundary from './components/ErrorBoundary';
import './App.css';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <div className="app">
          <header className="navbar" role="banner">
            <h1>Property Intelligence Platform</h1>
            <nav role="navigation" aria-label="Main navigation">
              <NavLink to="/" end aria-current="page">Dashboard</NavLink>
              <NavLink to="/tenants" aria-label="View tenants and lease renewal predictions">Tenants</NavLink>
              <NavLink to="/maintenance" aria-label="View maintenance risk predictions">Maintenance</NavLink>
              <NavLink to="/pricing" aria-label="View rent pricing recommendations">Pricing</NavLink>
            </nav>
          </header>
          <main style={{ minHeight: 'calc(100vh - 120px)', backgroundColor: '#f5f5f5' }} role="main">
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/tenants" element={<Tenants />} />
                <Route path="/maintenance" element={<Maintenance />} />
                <Route path="/pricing" element={<Pricing />} />
              </Routes>
            </ErrorBoundary>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
}

export default App;

