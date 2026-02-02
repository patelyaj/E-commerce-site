// import { Route } from 'lucide-react';
import './App.css';
import Navbar from './pages/components/Navbar';
import HomePage from './pages/HomePage';
import { BrowserRouter, Routes,Route } from 'react-router-dom';

function App() {

  return (
    <>
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <HomePage />
            </>
          }
        />
      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App;