import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser } from '@/features/auth';
import { changeUserRole, fetchUsers, selectUsers } from '../model/usersSlice';

export function useUsers() {
  const dispatch = useDispatch();
  const load = useCallback(() => {
    dispatch(fetchUsers());
  }, [dispatch]);
  useEffect(load, [load]);

  return {
    ...useSelector(selectUsers),
    currentUserId: useSelector(selectCurrentUser)?.id,
    retry: load,
    changeRole: useCallback((id, role) => dispatch(changeUserRole({ id, role })), [dispatch]),
  };
}
