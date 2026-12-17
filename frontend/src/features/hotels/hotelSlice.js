import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
const API_URL = `${BASE_URL}/api/hotels`;
const WISHLIST_STORAGE_KEY = 'stayfinder_wishlist';

export const HOTEL_CATEGORIES = [
  'All Hotels',
  'Beach Resorts',
  'City Boutique',
  'Mountain Lodges',
  'Business Stays',
  'Heritage Hotels',
  'Eco Retreats',
];

export const HOTEL_TYPES = [
  'Boutique Hotel',
  'Resort & Spa',
  'Business Hotel',
  'Villa & Suite',
];

export const RATING_TIERS = [5, 4, 3, 2];

export function getFilledStars(ratingValue) {
  const num = Number(ratingValue) || 0;
  if (num >= 4.5) {
    return 5;
  }
  return Math.max(1, Math.min(5, Math.floor(num)));
}

function loadSavedWishlist() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishlistToStorage(ids) {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    return;
  }
}

export function getImageUrl(imagePath) {
  if (!imagePath) {
    return '/images/hotel-suite.jpg';
  }
  if (
    imagePath.startsWith('http') ||
    imagePath.startsWith('blob:') ||
    imagePath.startsWith('/images/')
  ) {
    return imagePath;
  }
  return `${BASE_URL}${imagePath}`;
}

export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (params = {}, { rejectWithValue }) => {
    const {
      search = '',
      minPrice = '',
      maxPrice = '',
      category = 'All Hotels',
      hotelTypes = [],
      ratings = [],
      sortBy = 'default',
      offset = 0,
      limit = 5,
    } = params;

    try {
      const response = await axios.get(API_URL, {
        params: {
          search,
          minPrice,
          maxPrice,
          category: category === 'All Hotels' ? '' : category,
          hotelTypes: hotelTypes.join(','),
          ratings: ratings.join(','),
          sortBy,
          offset,
          limit,
        },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load hotels');
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to load hotel details');
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add hotel');
    }
  }
);

export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update hotel');
    }
  }
);

export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async (id, { rejectWithValue }) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      return Number(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete hotel');
    }
  }
);

const hotelSlice = createSlice({
  name: 'hotels',
  initialState: {
    items: [],
    selectedHotel: null,
    total: 0,
    offset: 0,
    limit: 5,
    typeCounts: {},
    wishlistIds: loadSavedWishlist(),
    loading: false,
    submitting: false,
    error: null,
    deleteSuccess: false,
    toastMessage: '',
  },
  reducers: {
    clearMessages: (state) => {
      state.error = null;
      state.deleteSuccess = false;
    },
    clearToast: (state) => {
      state.toastMessage = '';
    },
    clearSelectedHotel: (state) => {
      state.selectedHotel = null;
    },
    toggleWishlist: (state, action) => {
      const hotelId = Number(action.payload);
      if (state.wishlistIds.includes(hotelId)) {
        state.wishlistIds = state.wishlistIds.filter((id) => id !== hotelId);
      } else {
        state.wishlistIds.push(hotelId);
      }
      saveWishlistToStorage(state.wishlistIds);
    },
    clearWishlist: (state) => {
      state.wishlistIds = [];
      saveWishlistToStorage([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.hotels;
        state.total = action.payload.total;
        state.offset = action.payload.offset;
        state.limit = action.payload.limit;
        state.typeCounts = action.payload.typeCounts || {};
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchHotelById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedHotel = action.payload;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createHotel.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.submitting = false;
        state.toastMessage = `"${action.payload.title}" added successfully!`;
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      .addCase(updateHotel.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.submitting = false;
        state.selectedHotel = action.payload;
        state.toastMessage = `"${action.payload.title}" updated successfully!`;
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      .addCase(deleteHotel.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.items = state.items.filter((hotel) => hotel.id !== action.payload);
        state.total = Math.max(0, state.total - 1);
        state.wishlistIds = state.wishlistIds.filter((id) => id !== action.payload);
        saveWishlistToStorage(state.wishlistIds);
        state.deleteSuccess = true;
        state.toastMessage = 'Hotel deleted successfully!';
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  clearMessages,
  clearToast,
  clearSelectedHotel,
  toggleWishlist,
  clearWishlist,
} = hotelSlice.actions;
export default hotelSlice.reducer;
