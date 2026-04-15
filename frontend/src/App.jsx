import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ScannerKiosk from './pages/ScannerKiosk';
import QRGenerator from './pages/QRGenerator';
import { LayoutDashboard, Camera, QrCode } from 'lucide-react';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="side-nav">
          <div className="nav-brand">
            <div className="brand-logo">TF</div>
            <h2>TECHNOFEST 2K26</h2>
          </div>
          
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                <LayoutDashboard size={20} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/scan" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                <Camera size={20} />
                <span>Kiosk Scanner</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/generate" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                <QrCode size={20} />
                <span>ID Generator</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scan" element={<ScannerKiosk />} />
            <Route path="/generate" element={<QRGenerator />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
