import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

function Navbar({ searchValue = '', onSearch }) {
  const [inputText, setInputText] = useState(searchValue);
  const totalHotels = useSelector((state) => state.hotels.total);
  const wishlistCount = useSelector((state) => state.hotels.wishlistIds.length);
  const navigate = useNavigate();
  const location = useLocation();

  function handleSubmit(e) {
    e.preventDefault();
    if (onSearch && location.pathname === '/') {
      onSearch(inputText);
    } else {
      const query = inputText.trim() ? `?search=${encodeURIComponent(inputText.trim())}` : '';
      navigate(`/${query}`);
    }
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          <span className="brand-badge" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="18.5" cy="5.5" r="2.2" fill="#fde68a" />
              <path
                d="M4 19V9.5L12 4L20 9.5V19H14.5V13.5H9.5V19H4Z"
                fill="#ffffff"
              />
            </svg>
          </span>
          <span>StayFinder</span>
        </Link>

        <form className="navbar-search" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Search hotels by title..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            aria-label="Search hotels by title"
          />
          <button type="submit" className="btn-search">
            Search
          </button>
        </form>

        <nav className="navbar-actions">
          <Link
            to="/explore"
            className={`btn btn-outline btn-sm nav-count-btn ${
              location.pathname === '/explore' ? 'nav-active' : ''
            }`}
          >
            Explore
          </Link>
          <Link
            to="/"
            className={`btn btn-outline btn-sm nav-count-btn ${
              location.pathname === '/' ? 'nav-active' : ''
            }`}
          >
            Hotels {totalHotels > 0 ? `(${totalHotels})` : ''}
          </Link>
          <Link
            to="/wishlist"
            className={`btn btn-outline btn-sm nav-count-btn ${
              location.pathname === '/wishlist' ? 'nav-active' : ''
            }`}
          >
            <span className="nav-heart">&hearts;</span> Wishlist ({wishlistCount})
          </Link>
          <Link to="/add" className="btn btn-primary btn-sm">
            + Add Hotel
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
