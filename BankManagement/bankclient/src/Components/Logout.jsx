import React, { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './store/auth';
import { Navigate } from 'react-router-dom';

export default function Logout() {
  const { logOutUser } = useAuth();
  const hasLoggedOut = useRef(false);
  
  useEffect(() => {
    if (!hasLoggedOut.current) {
      logOutUser();
      toast.success("User logout successful", { position: "top-right" });
      hasLoggedOut.current = true;
    }
  }, [logOutUser]);

  return <Navigate to="/home" />;
}

