import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import {
  clearMessages,
  clearWishlist,
  deleteHotel,
  fetchHotels,
} from '../features/hotels/hotelSlice';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HotelCard from '../components/HotelCard';
import DeleteSuccessModal from '../components/DeleteSuccessModal';

function WishlistPage() {
  const dispatch = useDispatch();
  const { items, wishlistIds, loading, error, deleteSuccess } = useSelector(
    (state) => state.hotels
  );
  const [hotelToDelete, setHotelToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchHotels({ limit: 50, offset: 0 }));
  }, [dispatch]);

  const savedHotels = items.filter((hotel) => wishlistIds.includes(hotel.id));

  async function handleConfirmDelete() {
    if (!hotelToDelete) {
      return;
    }
    const deletedId = hotelToDelete.id;
    setHotelToDelete(null);
    await dispatch(deleteHotel(deletedId));
  }

  return (
    <div className="page-wrapper">
      <Helmet>
        <title>Saved Wishlist | StayFinder</title>
        <meta
          name="description"
          content="View and manage your saved favorite hotels in your StayFinder wishlist."
        />
      </Helmet>

      <Navbar />

      <section className="hero-banner">
        <div className="container">
          <span className="hero-eyebrow">Saved favorites</span>
          <h1>Your Wishlist</h1>
          <p className="hero-quote">
            &ldquo;Keep the stays that sparked your calm, ready whenever you are.&rdquo;
          </p>
          <p className="breadcrumb">
            <Link to="/">Home</Link> &gt; <span>Wishlist</span>
          </p>
        </div>
      </section>

      <main className="container main-content">
        <div className="results-toolbar">
          <p className="results-count">
            <strong>{savedHotels.length}</strong>{' '}
            {savedHotels.length === 1 ? 'saved stay' : 'saved stays'} in your wishlist
          </p>

          <div className="toolbar-controls">
            {savedHotels.length > 0 && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => dispatch(clearWishlist())}
              >
                Clear Wishlist
              </button>
            )}
            <Link to="/explore" className="btn btn-outline btn-sm">
              Explore More
            </Link>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {loading && items.length === 0 ? (
          <div className="empty-state">Loading your wishlist...</div>
        ) : savedHotels.length === 0 ? (
          <div className="empty-state">
            <h3>Your wishlist is empty</h3>
            <p>
              Tap the heart icon on any hotel card to save your favorite stays here for easy
              comparison.
            </p>
            <div className="modal-actions">
              <Link to="/" className="btn btn-primary">
                Browse Hotels
              </Link>
              <Link to="/explore" className="btn btn-outline">
                Explore Destinations
              </Link>
            </div>
          </div>
        ) : (
          <div className="hotel-list">
            {savedHotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                onDelete={(item) => setHotelToDelete(item)}
              />
            ))}
          </div>
        )}
      </main>

      <DeleteSuccessModal
        isOpen={deleteSuccess}
        onClose={() => dispatch(clearMessages())}
        message="The hotel has been removed from the listing."
        confirmHotel={hotelToDelete}
        onConfirmDelete={handleConfirmDelete}
        onCancelDelete={() => setHotelToDelete(null)}
      />

      <Footer />
    </div>
  );
}

export default WishlistPage;
