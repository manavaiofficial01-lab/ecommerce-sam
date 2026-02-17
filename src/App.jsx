import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './home'
import CartPage from './CartPage'
import TrackingPage from './TrackingPage'
import SearchResults from './SearchResults'
import ScrollToTop from './ScrollToTop'
import AdminDashboard from './AdminDashboard'

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  )
}

export default App
