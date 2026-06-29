// Remote mount component (homeApp.jsx or similar)
import React, { useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { mount } from 'auth/App';

export default ({ onSignIn }) => {
  const ref = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const mountRef = useRef(null); // Store the mount instance

  useEffect(() => {
    // Clear the container before mounting
    if (ref.current) {
      ref.current.innerHTML = '';
    }

    // Mount the remote app
    const mountInstance = mount(ref.current, {
      initialPath: location.pathname,
      onNavigate: ({ pathname: nextPath }) => {
        if (location.pathname !== nextPath) {
          navigate(nextPath);
        }
      },
      onSignIn,
    });

    // Store the mount instance for cleanup
    mountRef.current = mountInstance;

    // Cleanup function
    return () => {
      if (mountRef.current && mountRef.current.unmount) {
        mountRef.current.unmount();
      }
      // Clear the DOM content as fallback
      if (ref.current) {
        ref.current.innerHTML = '';
      }
    };
  }, [location.pathname, navigate, onSignIn]);

  // Handle parent navigation changes
  useEffect(() => {
    if (mountRef.current && mountRef.current.onParentNavigate) {
      mountRef.current.onParentNavigate({ pathname: location.pathname });
    }
  }, [location.pathname]);

  return <div ref={ref} />;
};