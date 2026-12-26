// /logout: ends the session and goes to /login WITHOUT remembering the page,
// so the next user does not land on a page of the previous one.
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { logout, selectIsAuthenticated } from '@/features/auth';

export function LogoutPage() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  useEffect(() => {
    dispatch(logout());
  }, [dispatch]);
  return isAuthenticated ? null : <Navigate to="/login" replace />;
}
