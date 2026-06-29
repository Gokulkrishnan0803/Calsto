import React from 'react';
// import './Popup.css'; // Add basic styling in this file

const Popup = ({ showPopUp, closePopUp, children }) => {
  // If showPopUp is false, render nothing
  if (!showPopUp) {
    return null;
  }

  return (
    <div className="popup-overlay" onClick={closePopUp}>
      {/* Stop propagation so clicks inside the modal don't close it */}
      <div className="popup-content" onClick={e => e.stopPropagation()}>
        {children}
        <button onClick={closePopUp} className="popup-close-btn">
          Close
        </button>
      </div>
    </div>
  );
};

export default Popup;
