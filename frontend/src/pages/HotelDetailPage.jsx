import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  clearMessages,
  clearSelectedHotel,
  deleteHotel,
  fetchHotelById,
  getFilledStars,
  getImageUrl,
  toggleWishlist,
} from '../features/hotels/hotelSlice';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DeleteSuccessModal from '../components/DeleteSuccessModal';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function HotelDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const { selectedHotel, loading, error, deleteSuccess, wishlistIds } = useSelector(
    (state) => state.hotels
  );
  const isWishlisted = selectedHotel ? wishlistIds.includes(selectedHotel.id) : false;
  const [userLocationMsg, setUserLocationMsg] = useState('');
  const [hotelToDelete, setHotelToDelete] = useState(null);

  useEffect(() => {
    dispatch(clearMessages());
    dispatch(fetchHotelById(id));

    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (!selectedHotel || !mapContainerRef.current) {
      return;
    }

    const lat = Number(selectedHotel.latitude);
    const lng = Number(selectedHotel.longitude);

    const map = L.map(mapContainerRef.current).setView([lat, lng], 13);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    L.marker([lat, lng])
      .addTo(map)
      .bindPopup(
        `<strong>${selectedHotel.title}</strong><br/>$${Number(selectedHotel.price).toFixed(2)} / night`
      )
      .openPopup();

    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [selectedHotel]);

  function handleShowMyLocation() {
    if (!navigator.geolocation) {
      setUserLocationMsg('Geolocation is not supported by your browser.');
      return;
    }

    setUserLocationMsg('Fetching your current location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude;
        const userLng = position.coords.longitude;

        if (mapInstanceRef.current && selectedHotel) {
          const hotelLat = Number(selectedHotel.latitude);
          const hotelLng = Number(selectedHotel.longitude);
          const distanceKm = calculateDistanceKm(userLat, userLng, hotelLat, hotelLng);

          setUserLocationMsg(
            `Your location: ${userLat.toFixed(4)}, ${userLng.toFixed(4)} • Distance to hotel: ${distanceKm.toFixed(1)} km`
          );

          L.circleMarker([userLat, userLng], {
            radius: 8,
            color: '#1e66f5',
            fillColor: '#1e66f5',
            fillOpacity: 0.75,
          })
            .addTo(mapInstanceRef.current)
            .bindPopup('Your current location')
            .openPopup();

          L.polyline(
            [
              [hotelLat, hotelLng],
              [userLat, userLng],
            ],
            { color: '#2563eb', weight: 2, dashArray: '6, 6' }
          ).addTo(mapInstanceRef.current);

          const bounds = L.latLngBounds([
            [hotelLat, hotelLng],
            [userLat, userLng],
          ]);
          mapInstanceRef.current.fitBounds(bounds, { padding: [45, 45] });
        }
      },
      () => {
        setUserLocationMsg('Permission denied or unable to get your current location.');
      }
    );
  }

  async function handleConfirmDelete() {
    if (!hotelToDelete) {
      return;
    }
    const deletedId = hotelToDelete.id;
    setHotelToDelete(null);
    await dispatch(deleteHotel(deletedId));
  }

  function handleModalClose() {
    dispatch(clearMessages());
    navigate('/');
  }

  return (
    <div className="page-wrapper">
      <Helmet>
        <title>
          {selectedHotel ? `${selectedHotel.title} | StayFinder` : 'Hotel Details | StayFinder'}
        </title>
        <meta
          name="description"
          content={
            selectedHotel
              ? selectedHotel.description.slice(0, 150)
              : 'View full hotel details and interactive location map.'
          }
        />
      </Helmet>

      <Navbar />

      <section className="hero-banner">
        <div className="container">
          <span className="hero-eyebrow">Find your golden hour</span>
          <h1>{selectedHotel ? selectedHotel.title : 'Hotel Details'}</h1>
          <p className="hero-quote">
            &ldquo;Take a deep breath, follow the shoreline, and step into quiet comfort.&rdquo;
          </p>
          <p className="breadcrumb">
            <Link to="/">Home</Link> &gt; <Link to="/">Hotels</Link> &gt;{' '}
            <span>{selectedHotel ? selectedHotel.title : 'Details'}</span>
          </p>
        </div>
      </section>

      <main className="container main-content">
        <div className="detail-top-bar">
          <Link to="/" className="btn btn-outline btn-sm">
            &larr; Back to Hotels
          </Link>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {loading && !selectedHotel ? (
          <div className="empty-state">Loading hotel details...</div>
        ) : !selectedHotel ? (
          <div className="empty-state">
            <h3>Hotel not found</h3>
            <Link to="/" className="btn btn-primary">
              Return to Hotel List
            </Link>
          </div>
        ) : (
          <div className="detail-grid">
            <div className="detail-card">
              <div className="detail-image-wrap">
                <img
                  src={getImageUrl(selectedHotel.image_path)}
                  alt={`${selectedHotel.title} hotel view`}
                  className="detail-image"
                />
              </div>

              <div className="detail-info">
                <div className="detail-header-row">
                  <div>
                    <h2>{selectedHotel.title}</h2>
                    <div className="rating-row" style={{ marginTop: '6px', marginBottom: 0 }}>
                      <span className="rating-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={
                              star <= getFilledStars(selectedHotel.rating)
                                ? 'star-filled'
                                : 'star-empty'
                            }
                          >
                            &#9733;
                          </span>
                        ))}
                      </span>
                      <span className="rating-score">
                        {Number(selectedHotel.rating || 4.5).toFixed(1)}
                      </span>
                      <span className="rating-reviews">
                        {selectedHotel.review_count || 24} reviews
                      </span>
                    </div>
                  </div>
                  <div className="detail-price">
                    ${Number(selectedHotel.price).toFixed(2)} <span>/ night</span>
                  </div>
                </div>

                <div className="hotel-card-meta" style={{ marginBottom: '12px' }}>
                  {selectedHotel.category && (
                    <span className="category-pill">{selectedHotel.category}</span>
                  )}
                  {selectedHotel.hotel_type && (
                    <span className="type-pill">{selectedHotel.hotel_type}</span>
                  )}
                </div>

                <p className="detail-coords">
                  Coordinates: <strong>{Number(selectedHotel.latitude).toFixed(4)}</strong>,{' '}
                  <strong>{Number(selectedHotel.longitude).toFixed(4)}</strong>{' '}
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${selectedHotel.latitude}&mlon=${selectedHotel.longitude}#map=14/${selectedHotel.latitude}/${selectedHotel.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="external-map-link"
                  >
                    Open in OpenStreetMap &#8599;
                  </a>
                </p>

                <h3 className="detail-subheading">About this hotel</h3>
                <p className="detail-description">{selectedHotel.description}</p>

                <div className="detail-actions">
                  <button
                    type="button"
                    className={`btn ${isWishlisted ? 'btn-wishlist-saved' : 'btn-outline'}`}
                    onClick={() => dispatch(toggleWishlist(selectedHotel.id))}
                  >
                    {isWishlisted ? '♥ Saved in Wishlist' : '♡ Save to Wishlist'}
                  </button>
                  <Link to={`/edit/${selectedHotel.id}`} className="btn btn-primary">
                    Edit Hotel
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setHotelToDelete(selectedHotel)}
                  >
                    Delete Hotel
                  </button>
                </div>
              </div>
            </div>

            <div className="map-card">
              <div className="map-card-header">
                <div>
                  <h3>Hotel Location Map</h3>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleShowMyLocation}
                >
                  Compare My Location
                </button>
              </div>
              {userLocationMsg && <p className="helper-text">{userLocationMsg}</p>}
              <div ref={mapContainerRef} className="leaflet-map-box" />
            </div>
          </div>
        )}
      </main>

      <DeleteSuccessModal
        isOpen={deleteSuccess}
        onClose={handleModalClose}
        message="The hotel has been deleted successfully."
        confirmHotel={hotelToDelete}
        onConfirmDelete={handleConfirmDelete}
        onCancelDelete={() => setHotelToDelete(null)}
      />

      <Footer />
    </div>
  );
}

export default HotelDetailPage;
