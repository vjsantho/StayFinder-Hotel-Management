import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import {
  clearMessages,
  deleteHotel,
  fetchHotels,
  HOTEL_CATEGORIES,
  HOTEL_TYPES,
  RATING_TIERS,
} from '../features/hotels/hotelSlice';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HotelCard from '../components/HotelCard';
import Pagination from '../components/Pagination';
import DeleteSuccessModal from '../components/DeleteSuccessModal';

const PAGE_LIMIT = 5;

function HotelListPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || 'All Hotels';

  const { items, total, typeCounts, loading, error, deleteSuccess } = useSelector(
    (state) => state.hotels
  );

  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedRatings, setSelectedRatings] = useState([]);
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useState('list');
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedMinPrice, setAppliedMinPrice] = useState('');
  const [appliedMaxPrice, setAppliedMaxPrice] = useState('');
  const [offset, setOffset] = useState(0);
  const [hotelToDelete, setHotelToDelete] = useState(null);

  const [openSections, setOpenSections] = useState({
    categories: true,
    types: true,
    price: true,
    ratings: true,
  });

  useEffect(() => {
    dispatch(
      fetchHotels({
        search,
        minPrice: appliedMinPrice,
        maxPrice: appliedMaxPrice,
        category: selectedCategory,
        hotelTypes: selectedTypes,
        ratings: selectedRatings,
        sortBy,
        offset,
        limit: PAGE_LIMIT,
      })
    );
  }, [
    dispatch,
    search,
    appliedMinPrice,
    appliedMaxPrice,
    selectedCategory,
    selectedTypes,
    selectedRatings,
    sortBy,
    offset,
  ]);

  function toggleSection(sectionName) {
    setOpenSections((prev) => ({
      ...prev,
      [sectionName]: !prev[sectionName],
    }));
  }

  function handleSearch(searchText) {
    const trimmed = searchText.trim();
    const nextParams = {};
    if (trimmed) {
      nextParams.search = trimmed;
    }
    if (selectedCategory !== 'All Hotels') {
      nextParams.category = selectedCategory;
    }
    setSearchParams(nextParams);
    setOffset(0);
  }

  function handleCategorySelect(category) {
    const nextParams = {};
    if (search) {
      nextParams.search = search;
    }
    if (category !== 'All Hotels') {
      nextParams.category = category;
    }
    setSearchParams(nextParams);
    setOffset(0);
  }

  function handleTypeToggle(typeName) {
    setSelectedTypes((prev) => {
      if (prev.includes(typeName)) {
        return prev.filter((item) => item !== typeName);
      }
      return [...prev, typeName];
    });
    setOffset(0);
  }

  function handleRatingToggle(starTier) {
    setSelectedRatings((prev) => {
      if (prev.includes(starTier)) {
        return prev.filter((item) => item !== starTier);
      }
      return [...prev, starTier];
    });
    setOffset(0);
  }

  function handleApplyPriceFilter(e) {
    e.preventDefault();
    setAppliedMinPrice(minPriceInput);
    setAppliedMaxPrice(maxPriceInput);
    setOffset(0);
  }

  function handleSliderChange(e) {
    const val = e.target.value;
    setMaxPriceInput(val);
    setAppliedMaxPrice(val);
    setOffset(0);
  }

  function handleResetFilters() {
    setSelectedTypes([]);
    setSelectedRatings([]);
    setSortBy('default');
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMinPrice('');
    setAppliedMaxPrice('');
    setSearchParams({});
    setOffset(0);
  }

  function handlePageChange(nextOffset) {
    setOffset(nextOffset);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleConfirmDelete() {
    if (!hotelToDelete) {
      return;
    }

    const deletedId = hotelToDelete.id;
    setHotelToDelete(null);
    await dispatch(deleteHotel(deletedId));

    if (items.length === 1 && offset > 0) {
      setOffset((prev) => Math.max(0, prev - PAGE_LIMIT));
    } else {
      dispatch(
        fetchHotels({
          search,
          minPrice: appliedMinPrice,
          maxPrice: appliedMaxPrice,
          category: selectedCategory,
          hotelTypes: selectedTypes,
          ratings: selectedRatings,
          sortBy,
          offset,
          limit: PAGE_LIMIT,
        })
      );
    }
  }

  function handleCloseModal() {
    dispatch(clearMessages());
  }

  const hasActiveFilters =
    search !== '' ||
    selectedCategory !== 'All Hotels' ||
    selectedTypes.length > 0 ||
    selectedRatings.length > 0 ||
    appliedMinPrice !== '' ||
    appliedMaxPrice !== '';

  return (
    <div className="page-wrapper">
      <Helmet>
        <title>StayFinder | Hotel Listings</title>
        <meta
          name="description"
          content="Browse hotels by category, hotel type, title, and price range, view details on interactive maps, and manage listings."
        />
      </Helmet>

      <Navbar key={search} searchValue={search} onSearch={handleSearch} />

      <section className="hero-banner">
        <div className="container">
          <span className="hero-eyebrow">Find your golden hour</span>
          <h1>Hotels &amp; Stays</h1>
          <p className="hero-quote">
            &ldquo;Where calm mornings meet ocean breezes — discover peaceful stays made to slow
            down and unwind.&rdquo;
          </p>
          <p className="breadcrumb">
            <Link to="/">Home</Link> &gt; <span>Hotels</span> &gt;{' '}
            <strong>{selectedCategory}</strong>
          </p>
        </div>
      </section>

      <main className="container main-content">
        <div className="listing-layout">
          <aside className="sidebar">
            <div className="sidebar-panel">
              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-header"
                  onClick={() => toggleSection('categories')}
                >
                  <span>Related categories</span>
                  <span className="chevron-icon">{openSections.categories ? '▴' : '▾'}</span>
                </button>

                {openSections.categories && (
                  <ul className="category-list">
                    {HOTEL_CATEGORIES.map((category) => (
                      <li key={category}>
                        <button
                          type="button"
                          className={`category-item ${
                            selectedCategory === category ? 'active' : ''
                          }`}
                          onClick={() => handleCategorySelect(category)}
                        >
                          {category}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-header"
                  onClick={() => toggleSection('types')}
                >
                  <span>Hotel types</span>
                  <span className="chevron-icon">{openSections.types ? '▴' : '▾'}</span>
                </button>

                {openSections.types && (
                  <div className="type-list">
                    {HOTEL_TYPES.map((typeName) => (
                      <label key={typeName} className="type-checkbox-row">
                        <span className="type-checkbox-left">
                          <input
                            type="checkbox"
                            checked={selectedTypes.includes(typeName)}
                            onChange={() => handleTypeToggle(typeName)}
                          />
                          <span>{typeName}</span>
                        </span>
                        <span className="type-count-badge">{typeCounts[typeName] ?? 0}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-header"
                  onClick={() => toggleSection('price')}
                >
                  <span>Price</span>
                  <span className="chevron-icon">{openSections.price ? '▴' : '▾'}</span>
                </button>

                {openSections.price && (
                  <form onSubmit={handleApplyPriceFilter} className="price-filter-body">
                    <input
                      type="range"
                      min="50"
                      max="500"
                      step="10"
                      value={maxPriceInput || 500}
                      onChange={handleSliderChange}
                      className="price-slider"
                      aria-label="Maximum price slider"
                    />

                    <div className="price-inputs-row">
                      <div className="price-input-group">
                        <label htmlFor="min-price">Min ($)</label>
                        <input
                          id="min-price"
                          type="number"
                          min="0"
                          placeholder="$0"
                          value={minPriceInput}
                          onChange={(e) => setMinPriceInput(e.target.value)}
                        />
                      </div>
                      <div className="price-input-group">
                        <label htmlFor="max-price">Max ($)</label>
                        <input
                          id="max-price"
                          type="number"
                          min="0"
                          placeholder="$500"
                          value={maxPriceInput}
                          onChange={(e) => setMaxPriceInput(e.target.value)}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-block">
                      APPLY
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-block reset-btn"
                      onClick={handleResetFilters}
                    >
                      Reset Filters
                    </button>
                  </form>
                )}
              </div>

              <div className="sidebar-section">
                <button
                  type="button"
                  className="sidebar-section-header"
                  onClick={() => toggleSection('ratings')}
                >
                  <span>Ratings</span>
                  <span className="chevron-icon">{openSections.ratings ? '▴' : '▾'}</span>
                </button>

                {openSections.ratings && (
                  <div className="type-list">
                    {RATING_TIERS.map((starTier) => (
                      <label key={starTier} className="rating-filter-row">
                        <input
                          type="checkbox"
                          checked={selectedRatings.includes(starTier)}
                          onChange={() => handleRatingToggle(starTier)}
                        />
                        <span className="rating-stars" aria-label={`${starTier} stars`}>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={star <= starTier ? 'star-filled' : 'star-empty'}
                            >
                              &#9733;
                            </span>
                          ))}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </aside>

          <section className="results-section">
            <div className="results-toolbar">
              <p className="results-count">
                <strong>{total}</strong> {total === 1 ? 'Hotel' : 'Hotels'} found
                {search ? ` for "${search}"` : ''}
              </p>

              <div className="toolbar-controls">
                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setOffset(0);
                  }}
                  aria-label="Sort hotels"
                >
                  <option value="default">Best match</option>
                  <option value="rating_desc">Top Rated</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>

                <div className="view-toggle" role="group" aria-label="View layout toggle">
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                    onClick={() => setViewMode('list')}
                    title="List View"
                    aria-label="List View"
                  >
                    &#9776;
                  </button>
                  <button
                    type="button"
                    className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    title="Grid View"
                    aria-label="Grid View"
                  >
                    &#9638;
                  </button>
                </div>

                <Link to="/add" className="btn btn-outline btn-sm mobile-add-btn">
                  + Add Hotel
                </Link>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="active-filters-bar">
                <span className="active-filters-label">Active filters:</span>

                {search && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => handleSearch('')}
                  >
                    Search: &quot;{search}&quot; &times;
                  </button>
                )}

                {selectedCategory !== 'All Hotels' && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => handleCategorySelect('All Hotels')}
                  >
                    Category: {selectedCategory} &times;
                  </button>
                )}

                {selectedTypes.map((typeName) => (
                  <button
                    key={typeName}
                    type="button"
                    className="filter-chip"
                    onClick={() => handleTypeToggle(typeName)}
                  >
                    Type: {typeName} &times;
                  </button>
                ))}

                {selectedRatings.map((starTier) => (
                  <button
                    key={starTier}
                    type="button"
                    className="filter-chip"
                    onClick={() => handleRatingToggle(starTier)}
                  >
                    {starTier}&#9733; Rating &times;
                  </button>
                ))}

                {appliedMinPrice !== '' && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => {
                      setMinPriceInput('');
                      setAppliedMinPrice('');
                      setOffset(0);
                    }}
                  >
                    Min: ${appliedMinPrice} &times;
                  </button>
                )}

                {appliedMaxPrice !== '' && (
                  <button
                    type="button"
                    className="filter-chip"
                    onClick={() => {
                      setMaxPriceInput('');
                      setAppliedMaxPrice('');
                      setOffset(0);
                    }}
                  >
                    Max: ${appliedMaxPrice} &times;
                  </button>
                )}

                <button type="button" className="clear-all-link" onClick={handleResetFilters}>
                  Clear all
                </button>
              </div>
            )}

            {error && <div className="alert-error">{error}</div>}

            {loading ? (
              <div className="empty-state">Loading hotels...</div>
            ) : items.length === 0 ? (
              <div className="empty-state">
                <h3>No hotels found</h3>
                <p>Try adjusting your category, hotel type, search, or price filters.</p>
                <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
                  Show All Hotels
                </button>
              </div>
            ) : (
              <div className={viewMode === 'grid' ? 'hotel-grid' : 'hotel-list'}>
                {items.map((hotel) => (
                  <HotelCard
                    key={hotel.id}
                    hotel={hotel}
                    viewMode={viewMode}
                    onDelete={(item) => setHotelToDelete(item)}
                  />
                ))}
              </div>
            )}

            <Pagination
              total={total}
              limit={PAGE_LIMIT}
              offset={offset}
              onPageChange={handlePageChange}
            />
          </section>
        </div>
      </main>

      <DeleteSuccessModal
        isOpen={deleteSuccess}
        onClose={handleCloseModal}
        message="The hotel has been removed from the listing."
        confirmHotel={hotelToDelete}
        onConfirmDelete={handleConfirmDelete}
        onCancelDelete={() => setHotelToDelete(null)}
      />

      <Footer />
    </div>
  );
}

export default HotelListPage;
