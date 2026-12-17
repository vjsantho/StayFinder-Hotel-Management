import { Routes, Route } from 'react-router-dom';
import HotelListPage from './pages/HotelListPage';
import AddEditHotelPage from './pages/AddEditHotelPage';
import HotelDetailPage from './pages/HotelDetailPage';
import ExplorePage from './pages/ExplorePage';
import WishlistPage from './pages/WishlistPage';
import ToastNotification from './components/ToastNotification';
import './App.css';

function App() {
  return (
    <>
      <ToastNotification />
      <Routes>
        <Route path="/" element={<HotelListPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
        <Route path="/add" element={<AddEditHotelPage />} />
        <Route path="/edit/:id" element={<AddEditHotelPage />} />
        <Route path="/hotels/:id" element={<HotelDetailPage />} />
      </Routes>
    </>
  );
}

export default App;
