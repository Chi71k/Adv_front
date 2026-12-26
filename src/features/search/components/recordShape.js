import PropTypes from 'prop-types';

export const recordShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  verdict: PropTypes.string.isRequired,
  riskScore: PropTypes.number.isRequired,
  category: PropTypes.string.isRequired,
  country: PropTypes.string.isRequired,
});
