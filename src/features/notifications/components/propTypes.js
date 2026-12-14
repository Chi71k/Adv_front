import PropTypes from 'prop-types';

export const notificationShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  caseId: PropTypes.string,
  severity: PropTypes.oneOf(['warning', 'danger']).isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  createdAt: PropTypes.string,
  read: PropTypes.bool.isRequired,
});
