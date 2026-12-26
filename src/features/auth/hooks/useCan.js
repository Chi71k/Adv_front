import { useSelector } from 'react-redux';
import { selectCan } from '../model/selectors';

/** const canClose = useCan(PERMISSIONS.CASE_CLOSE) - may the current user do this? */
export function useCan(permission) {
  return useSelector((state) => selectCan(state, permission));
}
