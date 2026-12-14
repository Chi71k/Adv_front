// Shared PropTypes shapes of the cases feature (documents the data contract of presenters).
import PropTypes from 'prop-types';

export const commentShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  authorId: PropTypes.string,
  text: PropTypes.string.isRequired,
  createdAt: PropTypes.string.isRequired,
});

export const caseShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  riskScore: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  assigneeId: PropTypes.string,
  comments: PropTypes.arrayOf(commentShape),
  createdAt: PropTypes.string.isRequired,
});

export const analystShape = PropTypes.shape({
  id: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
});
