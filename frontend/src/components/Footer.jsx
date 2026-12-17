import { useState } from 'react';
import { Link } from 'react-router-dom';

const currentYear = new Date().getFullYear();
const SUPPORT_EMAIL = 'support@stayfinder.com';

function Footer() {
  const [isMailModalOpen, setIsMailModalOpen] = useState(false);
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('Hotel Listing Inquiry');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  function openMailModal() {
    setFormError('');
    setSentSuccess(false);
    setIsMailModalOpen(true);
  }

  function closeMailModal() {
    setIsMailModalOpen(false);
    setFormError('');
    setSentSuccess(false);
  }

  function handleCopyEmail() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleSendInquiry(e) {
    e.preventDefault();
    if (!senderEmail.trim() || !senderEmail.includes('@')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!subject.trim()) {
      setFormError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 5) {
      setFormError('Please enter a short message (at least 5 characters).');
      return;
    }

    setFormError('');
    setSentSuccess(true);
  }

  const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    message ? `From: ${senderEmail}\n\n${message}` : ''
  )}`;

  return (
    <>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <h3 className="footer-brand">StayFinder</h3>
            <p className="footer-text">
              Simple and reliable hotel directory for discovering, adding, and managing stays across
              top destinations.
            </p>
            <p className="footer-copy">&copy; {currentYear} StayFinder Hotel Management</p>
          </div>

          <div>
            <h4 className="footer-heading">Explore</h4>
            <ul className="footer-links">
              <li>
                <Link to="/explore">Explore Destinations</Link>
              </li>
              <li>
                <Link to="/">Hotel Listings</Link>
              </li>
              <li>
                <Link to="/wishlist">Saved Wishlist</Link>
              </li>
              <li>
                <Link to="/add">Add New Hotel</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Features</h4>
            <ul className="footer-links">
              <li>Title &amp; Price Search</li>
              <li>Interactive Map View</li>
              <li>Wishlist &amp; Categories</li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Support &amp; Contact</h4>
            <p className="footer-text">Need help with a stay or listing? Reach out by email:</p>
            <button
              type="button"
              className="footer-mail-btn"
              onClick={openMailModal}
            >
              &#9993; {SUPPORT_EMAIL}
            </button>
            <div>
              <button
                type="button"
                className="footer-contact-cta"
                onClick={openMailModal}
              >
                Contact via Mail &rarr;
              </button>
            </div>
          </div>
        </div>
      </footer>

      {isMailModalOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Contact by Email">
          <div className="modal-box contact-modal-box">
            <div className="contact-modal-header">
              <div>
                <h3>Contact StayFinder Support</h3>
                <p className="contact-to-line">
                  To: <strong>{SUPPORT_EMAIL}</strong>
                  <button type="button" className="copy-email-btn" onClick={handleCopyEmail}>
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </p>
              </div>
              <button
                type="button"
                className="modal-close-x"
                onClick={closeMailModal}
                aria-label="Close contact dialog"
              >
                &times;
              </button>
            </div>

            {sentSuccess ? (
              <div className="contact-success-box">
                <div className="modal-icon">&#10003;</div>
                <h4>Message Ready!</h4>
                <p>
                  Thank you! Your inquiry from <strong>{senderEmail}</strong> has been prepared for{' '}
                  <strong>{SUPPORT_EMAIL}</strong>.
                </p>
                <div className="modal-actions">
                  <a href={mailtoHref} className="btn btn-primary btn-sm">
                    Open in Mail App
                  </a>
                  <button type="button" className="btn btn-outline btn-sm" onClick={closeMailModal}>
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form className="contact-mail-form" onSubmit={handleSendInquiry} noValidate>
                {formError && <div className="alert-error">{formError}</div>}

                <div className="form-group">
                  <label htmlFor="contact-email">Your Email</label>
                  <input
                    id="contact-email"
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contact-subject">Subject</label>
                  <input
                    id="contact-subject"
                    type="text"
                    className="form-control"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contact-message">Message</label>
                  <textarea
                    id="contact-message"
                    rows="4"
                    className="form-control"
                    placeholder="Write your question about a hotel booking or listing..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <div className="contact-form-actions">
                  <button type="submit" className="btn btn-primary btn-sm">
                    Send Message
                  </button>
                  <a href={mailtoHref} className="btn btn-outline btn-sm">
                    Open Mail App
                  </a>
                  <button type="button" className="btn btn-outline btn-sm" onClick={closeMailModal}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default Footer;
