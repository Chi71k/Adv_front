import PropTypes from 'prop-types';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { axisProps, tooltipProps } from './chartTheme';
import { chartThemeShape } from './chartPropTypes';

export function DetectionsChart({ data, theme }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
        <CartesianGrid stroke={theme.grid} vertical={false} />
        <XAxis dataKey="day" {...axisProps(theme)} />
        <YAxis allowDecimals={false} {...axisProps(theme)} />
        <Tooltip {...tooltipProps(theme)} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          name="All scans"
          dataKey="scans"
          stroke={theme.series[0]}
          strokeWidth={2}
          dot={{ r: 4 }}
        />
        <Line
          name="Fraudulent"
          dataKey="fraudulent"
          stroke={theme.series[1]}
          strokeWidth={2}
          dot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

DetectionsChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      day: PropTypes.string.isRequired,
      scans: PropTypes.number.isRequired,
      fraudulent: PropTypes.number.isRequired,
    }),
  ).isRequired,
  theme: chartThemeShape.isRequired,
};
