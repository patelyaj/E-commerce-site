import Navbar from './pages/components/Navbar';
import HomePage from './pages/HomePage';
import { BrowserRouter, Routes,Route } from 'react-router-dom';
import FilterNavbar from './pages/components/FilterNavbar';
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
              <FilterNavbar/>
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