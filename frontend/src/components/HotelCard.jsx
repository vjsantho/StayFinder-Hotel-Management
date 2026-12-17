import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getFilledStars, getImageUrl, toggleWishlist } from '../features/hotels/hotelSlice';

function HotelCard({ hotel, onDelete, viewMode = 'list' }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const wishlistIds = useSelector((state) => state.hotels.wishlistIds);
  const isWishlisted = wishlistIds.includes(hotel.id);

  function handleCardClick() {
    navigate(`/hotels/${hotel.id}`);
  }

  function handleEditClick(e) {
    e.stopPropagation();
    navigate(`/edit/${hotel.id}`);
  }

  function handleDeleteClick(e) {
    e.stopPropagation();
    onDelete(hotel);
  }

  function handleWishlistClick(e) {
    e.stopPropagation();
    dispatch(toggleWishlist(hotel.id));
  }

  const maxDescLength = viewMode === 'grid' ? 105 : 140;
  const shortDescription =
    hotel.description.length > maxDescLength
      ? `${hotel.description.slice(0, maxDescLength)}...`
      : hotel.description;

  const filledStars = getFilledStars(hotel.rating);
  const ratingValue = Number(hotel.rating || 4.5).toFixed(1);
  const reviewCount = hotel.review_count || 24;

  return (
    <article
      className={`hotel-card ${viewMode === 'grid' ? 'hotel-card-grid' : ''}`}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
    >
      <div className="hotel-card-image-wrap">
        <img
          src={getImageUrl(hotel.image_path)}
          alt={`${hotel.title} hotel photo`}
          className="hotel-card-image"
        />
        {hotel.hotel_type && <span className="image-type-tag">{hotel.hotel_type}</span>}
        <button
          type="button"
          className={`wishlist-heart-btn ${isWishlisted ? 'saved' : ''}`}
          onClick={handleWishlistClick}
          title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          {isWishlisted ? '♥' : '♡'}
        </button>
      </div>

      <div className="hotel-card-body">
        <h3 className="hotel-card-title">{hotel.title}</h3>
        <div className="rating-row" aria-label={`Rated ${ratingValue} out of 5`}>
          <span className="rating-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <span key={star} className={star <= filledStars ? 'star-filled' : 'star-empty'}>
                &#9733;
              </span>
            ))}
          </span>
          <span className="rating-score">{ratingValue}</span>
          <span className="rating-reviews">{reviewCount} reviews</span>
        </div>
        <p className="hotel-card-desc">{shortDescription}</p>
        <div className="hotel-card-meta">
          {hotel.category && <span className="category-pill">{hotel.category}</span>}
          {hotel.hotel_type && <span className="type-pill">{hotel.hotel_type}</span>}
          <span className="hotel-card-coords">
            Lat {Number(hotel.latitude).toFixed(2)}, Lng {Number(hotel.longitude).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="hotel-card-right">
        <div className="hotel-price-box">
          <div>
            <span className="hotel-price">${Number(hotel.price).toFixed(0)}</span>
            <span className="hotel-price-unit"> / night</span>
          </div>
          <span className="free-cancel-text">&#10003; Free cancellation</span>
        </div>

        <div className="hotel-card-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={handleCardClick}>
            VIEW DETAILS
          </button>
          <div className="hotel-crud-row">
            <button type="button" className="btn btn-outline btn-sm" onClick={handleEditClick}>
              Edit
            </button>
            <button type="button" className="btn btn-danger btn-sm" onClick={handleDeleteClick}>
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default HotelCard;
