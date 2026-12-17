import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Helmet } from 'react-helmet-async';
import {
  clearMessages,
  clearSelectedHotel,
  createHotel,
  fetchHotelById,
  updateHotel,
} from '../features/hotels/hotelSlice';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HotelForm from '../components/HotelForm';

function AddEditHotelPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { selectedHotel, loading, submitting, error } = useSelector((state) => state.hotels);

  useEffect(() => {
    dispatch(clearMessages());
    if (isEdit) {
      dispatch(fetchHotelById(id));
    } else {
      dispatch(clearSelectedHotel());
    }

    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id, isEdit]);

  async function handleFormSubmit(formData) {
    let resultAction;
    if (isEdit) {
      resultAction = await dispatch(updateHotel({ id, formData }));
    } else {
      resultAction = await dispatch(createHotel(formData));
    }

    if (!resultAction.error) {
      navigate('/');
    }
  }

  return (
    <div className="page-wrapper">
      <Helmet>
        <title>{isEdit ? 'Edit Hotel | StayFinder' : 'Add Hotel | StayFinder'}</title>
        <meta
          name="description"
          content={
            isEdit
              ? 'Update hotel details, pricing, image, and location coordinates.'
              : 'Add a new hotel listing with image upload, description, coordinates, and price.'
          }
        />
      </Helmet>

      <Navbar />

      <section className="hero-banner">
        <div className="container">
          <span className="hero-eyebrow">Find your golden hour</span>
          <h1>{isEdit ? 'Edit Hotel' : 'Add New Hotel'}</h1>
          <p className="hero-quote">
            &ldquo;Every unforgettable journey begins with a peaceful place to call home.&rdquo;
          </p>
          <p className="breadcrumb">
            <Link to="/">Home</Link> &gt; <Link to="/">Hotels</Link> &gt;{' '}
            <span>{isEdit ? 'Edit' : 'Add'}</span>
          </p>
        </div>
      </section>

      <main className="container main-content">
        <div className="form-page-card">
          <div className="form-page-header">
            <h2>{isEdit ? 'Update Hotel Information' : 'Create Hotel Listing'}</h2>
          </div>

          {error && <div className="alert-error">{error}</div>}

          {isEdit && loading && !selectedHotel ? (
            <div className="empty-state">Loading hotel details...</div>
          ) : (
            <HotelForm
              key={isEdit ? selectedHotel?.id || 'loading' : 'new'}
              initialData={isEdit ? selectedHotel : null}
              isEdit={isEdit}
              submitting={submitting}
              onSubmit={handleFormSubmit}
              onCancel={() => navigate('/')}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AddEditHotelPage;
