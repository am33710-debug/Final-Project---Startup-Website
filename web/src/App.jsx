import { Outlet } from 'react-router-dom';

import Navbar from './components/layout/Navbar/Navbar';
import Footer from './components/layout/Footer/Footer';

import './App.css';

export default function App() {
  return (
    <div id="app-container">
      <Navbar/>
      <Outlet/>
      <Footer/>
    </div>
  );
}