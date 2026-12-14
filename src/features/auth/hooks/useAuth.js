// Facade hook: containers use this instead of touching dispatch/selectors directly.
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from '../model/authSlice';
import {
  selectAuthError,
  selectAuthStatus,
  selectCurrentUser,
  selectIsAuthenticated,
} from '../model/selectors';

export function useAuth() {
  const dispatch = useDispatch();
  return {
    user: useSelector(selectCurrentUser),
    isAuthenticated: useSelector(selectIsAuthenticated),
    status: useSelector(selectAuthStatus),
    error: useSelector(selectAuthError),
    // unwrap() turns the thunk result into a normal promise (throws on rejection)
    login: useCallback((credentials) => dispatch(login(credentials)).unwrap(), [dispatch]),
    logout: useCallback(() => dispatch(logout()), [dispatch]),
  };
}
