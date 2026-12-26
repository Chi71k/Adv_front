// Which filters the search page has and how they are read from the URL.
import { oneOf, pageNumber } from '@/shared/lib/urlParams';

export const VERDICTS = ['fraudulent', 'suspicious', 'safe'];
export const CATEGORIES = [
  'banking',
  'crypto',
  'delivery',
  'education',
  'government',
  'lottery',
  'marketplace',
  'news',
  'other',
  'social',
];

export const DEFAULT_FILTERS = Object.freeze({ q: '', verdict: 'all', category: 'all', page: 1 });

export const parseFilters = (params) => ({
  q: params.get('q') ?? '',
  verdict: oneOf(params.get('verdict'), VERDICTS, 'all'),
  category: oneOf(params.get('category'), CATEGORIES, 'all'),
  page: pageNumber(params.get('page')),
});
