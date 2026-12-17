function DeleteSuccessModal({
  isOpen,
  onClose,
  message,
  confirmHotel = null,
  onConfirmDelete,
  onCancelDelete,
}) {
  if (confirmHotel) {
    return (
      <div className="modal-overlay" role="dialog" aria-modal="true">
        <div className="modal-box">
          <div className="modal-icon modal-icon-warn">!</div>
          <h3>Delete Hotel?</h3>
          <p>
            Are you sure you want to delete <strong>{confirmHotel.title}</strong>? This action
            cannot be undone.
          </p>
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onCancelDelete}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger-solid" onClick={onConfirmDelete}>
              Yes, Delete
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-box">
        <div className="modal-icon">&#10003;</div>
        <h3>Deleted Successfully</h3>
        <p>{message || 'The hotel record has been deleted successfully.'}</p>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}

export default DeleteSuccessModal;
