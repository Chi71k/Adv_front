import PropTypes from 'prop-types';

export const chartThemeShape = PropTypes.shape({
  series: PropTypes.arrayOf(PropTypes.string).isRequired,
  grid: PropTypes.string.isRequired,
  axis: PropTypes.string.isRequired,
  tick: PropTypes.string.isRequired,
  tooltipBg: PropTypes.string.isRequired,
});
