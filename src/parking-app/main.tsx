import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import ParkingSimulator from '../pages/ParkingSimulator';
import './standalone.css';

createRoot(document.getElementById('parking-root')!).render(
  <BrowserRouter><ParkingSimulator /></BrowserRouter>,
);
