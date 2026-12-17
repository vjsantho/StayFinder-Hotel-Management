import { useEffect, useState } from 'react';
import {
  getImageUrl,
  HOTEL_CATEGORIES,
  HOTEL_TYPES,
} from '../features/hotels/hotelSlice';

function HotelForm({ initialData = null, isEdit = false, submitting = false, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [category, setCategory] = useState(initialData?.category || 'City Boutique');
  const [hotelType, setHotelType] = useState(initialData?.hotel_type || 'Boutique Hotel');
  const [latitude, setLatitude] = useState(
    initialData?.latitude !== undefined ? String(initialData.latitude) : ''
  );
  const [longitude, setLongitude] = useState(
    initialData?.longitude !== undefined ? String(initialData.longitude) : ''
  );
  const [price, setPrice] = useState(
    initialData?.price !== undefined ? String(initialData.price) : ''
  );
  const [rating, setRating] = useState(
    initialData?.rating !== undefined ? String(initialData.rating) : '4.5'
  );
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    initialData?.image_path ? getImageUrl(initialData.image_path) : ''
  );
  const [errors, setErrors] = useState({});
  const [geoStatus, setGeoStatus] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, image: 'Please select a valid image file (JPG, PNG, WEBP).' }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image size must be 5MB or smaller.' }));
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: '' }));
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocation is not supported by your browser.');
      return;
    }

    setGeoStatus('Detecting your location...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setGeoStatus('Location coordinates filled!');
        setErrors((prev) => ({ ...prev, latitude: '', longitude: '' }));
      },
      () => {
        setGeoStatus('Could not access your location. Please enter coordinates manually.');
      }
    );
  }

  function validateForm() {
    const nextErrors = {};

    if (!isEdit && !imageFile && !previewUrl) {
      nextErrors.image = 'Hotel image is required.';
    }

    if (!title.trim()) {
      nextErrors.title = 'Hotel title is required.';
    } else if (title.trim().length < 3) {
      nextErrors.title = 'Hotel title must be at least 3 characters.';
    }

    if (!description.trim()) {
      nextErrors.description = 'Description is required.';
    } else if (description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }

    const latNum = Number(latitude);
    if (latitude === '' || Number.isNaN(latNum)) {
      nextErrors.latitude = 'Valid latitude is required.';
    } else if (latNum < -90 || latNum > 90) {
      nextErrors.latitude = 'Latitude must be between -90 and 90.';
    }

    const lngNum = Number(longitude);
    if (longitude === '' || Number.isNaN(lngNum)) {
      nextErrors.longitude = 'Valid longitude is required.';
    } else if (lngNum < -180 || lngNum > 180) {
      nextErrors.longitude = 'Longitude must be between -180 and 180.';
    }

    const priceNum = Number(price);
    if (price === '' || Number.isNaN(priceNum)) {
      nextErrors.price = 'Valid price is required.';
    } else if (priceNum <= 0) {
      nextErrors.price = 'Price must be greater than 0.';
    }

    const ratingNum = Number(rating);
    if (rating === '' || Number.isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      nextErrors.rating = 'Rating must be between 1.0 and 5.0.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('category', category);
    formData.append('hotel_type', hotelType);
    formData.append('latitude', latitude.trim());
    formData.append('longitude', longitude.trim());
    formData.append('price', price.trim());
    formData.append('rating', rating.trim());
    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  }

  return (
    <form className="hotel-form" onSubmit={handleSubmit} noValidate>
      <div className="form-group">
        <label htmlFor="hotel-image">
          Hotel Image {!isEdit && <span className="required">*</span>}
        </label>
        <input
          id="hotel-image"
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="form-control"
        />
        {errors.image && <p className="field-error">{errors.image}</p>}

        {previewUrl && (
          <div className="image-preview-box">
            <img src={previewUrl} alt="Hotel preview" className="image-preview" />
          </div>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="hotel-title">
          Hotel Title <span className="required">*</span>
        </label>
        <input
          id="hotel-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Azure Bay Beach Resort"
          className="form-control"
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="hotel-description">
          Description <span className="required">*</span>
        </label>
        <textarea
          id="hotel-description"
          rows="4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe amenities, nearby attractions, and room highlights..."
          className="form-control"
        />
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label htmlFor="hotel-category">Category</label>
          <select
            id="hotel-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="form-control"
          >
            {HOTEL_CATEGORIES.filter((item) => item !== 'All Hotels').map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="hotel-type">Hotel Type</label>
          <select
            id="hotel-type"
            value={hotelType}
            onChange={(e) => setHotelType(e.target.value)}
            className="form-control"
          >
            {HOTEL_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row-head">
        <span className="form-section-label">Location Coordinates</span>
        <button type="button" className="btn btn-outline btn-sm" onClick={handleUseCurrentLocation}>
          Use My Current Location
        </button>
      </div>
      {geoStatus && <p className="helper-text">{geoStatus}</p>}

      <div className="form-grid-2">
        <div className="form-group">
          <label htmlFor="hotel-latitude">
            Latitude <span className="required">*</span>
          </label>
          <input
            id="hotel-latitude"
            type="number"
            step="any"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
            placeholder="e.g., 15.2993"
            className="form-control"
          />
          {errors.latitude && <p className="field-error">{errors.latitude}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-longitude">
            Longitude <span className="required">*</span>
          </label>
          <input
            id="hotel-longitude"
            type="number"
            step="any"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
            placeholder="e.g., 74.1240"
            className="form-control"
          />
          {errors.longitude && <p className="field-error">{errors.longitude}</p>}
        </div>
      </div>

      <div className="form-grid-2">
        <div className="form-group">
          <label htmlFor="hotel-price">
            Price per Night (USD) <span className="required">*</span>
          </label>
          <input
            id="hotel-price"
            type="number"
            step="0.01"
            min="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="e.g., 150"
            className="form-control"
          />
          {errors.price && <p className="field-error">{errors.price}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-rating">Rating (1.0 - 5.0)</label>
          <input
            id="hotel-rating"
            type="number"
            step="0.1"
            min="1"
            max="5"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            placeholder="4.5"
            className="form-control"
          />
          {errors.rating && <p className="field-error">{errors.rating}</p>}
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : isEdit ? 'Update Hotel' : 'Add Hotel'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default HotelForm;
