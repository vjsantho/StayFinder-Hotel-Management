import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearToast } from '../features/hotels/hotelSlice';

function ToastNotification() {
  const dispatch = useDispatch();
  const toastMessage = useSelector((state) => state.hotels.toastMessage);

  useEffect(() => {
    if (!toastMessage) {
      return;
    }

    const timer = setTimeout(() => {
      dispatch(clearToast());
    }, 4000);

    return () => clearTimeout(timer);
  }, [dispatch, toastMessage]);

  if (!toastMessage) {
    return null;
  }

  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className="toast-banner">
        <span className="toast-icon">&#10003;</span>
        <span className="toast-text">{toastMessage}</span>
        <button
          type="button"
          className="toast-close"
          onClick={() => dispatch(clearToast())}
          aria-label="Close notification"
        >
          &times;
        </button>
      </div>
    </div>
  );
}

export default ToastNotification;
