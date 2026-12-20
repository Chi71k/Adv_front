import PropTypes from 'prop-types';

export const recordShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  host: PropTypes.string.isRequired,
  riskScore: PropTypes.number.isRequired,
  verdict: PropTypes.string.isRequired,
  triggered: PropTypes.arrayOf(PropTypes.string).isRequired,
  category: PropTypes.string.isRequired,
  country: PropTypes.string.isRequired,
  registrar: PropTypes.string.isRequired,
  ssl: PropTypes.string.isRequired,
  domainAgeDays: PropTypes.number.isRequired,
  source: PropTypes.string.isRequired,
  scanCount: PropTypes.number.isRequired,
  firstSeen: PropTypes.string.isRequired,
  lastScanned: PropTypes.string.isRequired,
});

export const sortShape = PropTypes.shape({
  key: PropTypes.string.isRequired,
  dir: PropTypes.oneOf(['asc', 'desc']).isRequired,
});

export const filtersShape = PropTypes.shape({
  search: PropTypes.string.isRequired,
  verdict: PropTypes.string.isRequired,
  category: PropTypes.string.isRequired,
  country: PropTypes.string.isRequired,
  minRisk: PropTypes.number.isRequired,
});
