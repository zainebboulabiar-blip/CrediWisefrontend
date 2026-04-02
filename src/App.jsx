import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Header from './components/Header';
import GestionnairePage from './pages/GestionnairePage';
import ClientPage from './pages/ClientPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Header />
        <nav className="app-nav">
          <ul>
            <li><Link to="/">Gestionnaires</Link></li>
            <li><Link to="/clients">Clients</Link></li>
          </ul>
        </nav>
        <Routes>
          <Route path="/" element={<GestionnairePage />} />
          <Route path="/clients" element={<ClientPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
