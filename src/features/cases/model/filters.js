// Filters of the case queue live in the URL (?status=new&assignee=u1), not in Redux.
import { CASE_STATUS, RISK_LABELS } from '@/shared/lib/constants';
import { oneOf } from '@/shared/lib/urlParams';

export const DEFAULT_FILTERS = Object.freeze({
  q: '',
  status: 'all',
  risk: 'all',
  assignee: 'all', // user id or "none" (unassigned)
});

export const parseFilters = (params) => ({
  q: params.get('q') ?? '',
  status: oneOf(params.get('status'), Object.values(CASE_STATUS), 'all'),
  risk: oneOf(params.get('risk'), Object.values(RISK_LABELS), 'all'),
  assignee: params.get('assignee') || 'all',
});
