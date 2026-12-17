import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { fetchHotels, getImageUrl } from '../features/hotels/hotelSlice';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DESTINATION_COLLECTIONS = [
  {
    category: 'Beach Resorts',
    tagline: 'Sunlit shorelines, ocean breezes, and calm infinity pools.',
    image: '/images/hotel-beach.jpg',
  },
  {
    category: 'Mountain Lodges',
    tagline: 'Pine forests, misty ridges, and cozy alpine mornings.',
    image: '/images/hotel-mountain.jpg',
  },
  {
    category: 'City Boutique',
    tagline: 'Stylish urban suites near cafes, culture, and skyline views.',
    image: '/images/hotel-suite.jpg',
  },
  {
    category: 'Heritage Hotels',
    tagline: 'Timeless architecture, serene courtyards, and local charm.',
    image: '/images/hotel-heritage.jpg',
  },
  {
    category: 'Eco Retreats',
    tagline: 'Peaceful nature escapes focused on wellness and sustainability.',
    image: '/images/hotel-villa.jpg',
  },
  {
    category: 'Business Stays',
    tagline: 'Connected workspaces, express check-in, and central access.',
    image: '/images/hotel-city.jpg',
  },
];

function ExplorePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const { items: hotels, loading } = useSelector((state) => state.hotels);
  const [activeHotelId, setActiveHotelId] = useState(null);

  useEffect(() => {
    dispatch(fetchHotels({ limit: 50, offset: 0 }));
  }, [dispatch]);

  useEffect(() => {
    if (!mapContainerRef.current || hotels.length === 0) {
      return;
    }

    const map = L.map(mapContainerRef.current).setView([20.5937, 78.9629], 5);
    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const bounds = [];
    markersRef.current = {};

    hotels.forEach((hotel) => {
      const lat = Number(hotel.latitude);
      const lng = Number(hotel.longitude);
      bounds.push([lat, lng]);

      const marker = L.marker([lat, lng]).addTo(map);
      marker.bindPopup(
        `<strong>${hotel.title}</strong><br/>${hotel.category} &bull; $${Number(hotel.price).toFixed(0)}/night<br/><a href="/hotels/${hotel.id}">View Details &rarr;</a>`
      );
      markersRef.current[hotel.id] = marker;
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [35, 35] });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [hotels]);

  function handleFocusHotel(hotel) {
    setActiveHotelId(hotel.id);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([Number(hotel.latitude), Number(hotel.longitude)], 11, {
        duration: 0.8,
      });
      const marker = markersRef.current[hotel.id];
      if (marker) {
        marker.openPopup();
      }
    }
  }

  return (
    <div className="page-wrapper">
      <Helmet>
        <title>Explore Destinations | StayFinder</title>
        <meta
          name="description"
          content="Explore hotel categories and view all hotel locations on an interactive destination map."
        />
      </Helmet>

      <Navbar />

      <section className="hero-banner">
        <div className="container">
          <span className="hero-eyebrow">Explore horizons</span>
          <h1>Explore Destinations</h1>
          <p className="hero-quote">
            &ldquo;Collect moments, not things — find the quiet place your soul has been looking
            for.&rdquo;
          </p>
          <p className="breadcrumb">
            <Link to="/">Home</Link> &gt; <span>Explore</span>
          </p>
        </div>
      </section>

      <main className="container main-content">
        <section className="explore-section">
          <div className="section-heading-row">
            <div>
              <h2>Browse by Experience</h2>
              <p className="section-subtitle">Pick a travel mood to filter matching stays</p>
            </div>
            <Link to="/" className="btn btn-outline btn-sm">
              View All Stays &rarr;
            </Link>
          </div>

          <div className="explore-collections-grid">
            {DESTINATION_COLLECTIONS.map((item) => (
              <button
                key={item.category}
                type="button"
                className="collection-card"
                onClick={() => navigate(`/?category=${encodeURIComponent(item.category)}`)}
              >
                <img src={item.image} alt={item.category} className="collection-card-image" />
                <div className="collection-card-overlay">
                  <h3>{item.category}</h3>
                  <p>{item.tagline}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="explore-section">
          <div className="section-heading-row">
            <div>
              <h2>Explore All Stays on the Map</h2>
              <p className="section-subtitle">
                Click any hotel card below or tap a pin to preview its location
              </p>
            </div>
          </div>

          <div className="explore-map-layout">
            <div className="explore-map-list">
              {loading && hotels.length === 0 ? (
                <div className="empty-state">Loading locations...</div>
              ) : (
                hotels.map((hotel) => (
                  <div
                    key={hotel.id}
                    className={`explore-mini-card ${activeHotelId === hotel.id ? 'active' : ''}`}
                    onClick={() => handleFocusHotel(hotel)}
                    role="button"
                    tabIndex={0}
                  >
                    <img
                      src={getImageUrl(hotel.image_path)}
                      alt={hotel.title}
                      className="explore-mini-thumb"
                    />
                    <div className="explore-mini-info">
                      <h4>{hotel.title}</h4>
                      <p>
                        {hotel.category} &bull; <strong>${Number(hotel.price).toFixed(0)}</strong>
                        /night
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="map-card explore-map-card">
              <div ref={mapContainerRef} className="leaflet-map-box explore-leaflet-box" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ExplorePage;
