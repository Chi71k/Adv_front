// "Risky URLs by country" bar chart (Recharts).
import PropTypes from 'prop-types';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const COLORS = { light: '#257de0', dark: '#338ced' };

export function RiskByCountryChart({ data, theme }) {
  return (
    <ResponsiveContainer width="100%" height={150}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
        <XAxis dataKey="name" tickLine={false} fontSize={11} />
        <YAxis allowDecimals={false} tickLine={false} fontSize={11} />
        <Tooltip />
        <Bar dataKey="count" name="Risky URLs" fill={COLORS[theme]} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

RiskByCountryChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({ name: PropTypes.string.isRequired, count: PropTypes.number.isRequired }),
  ).isRequired,
  theme: PropTypes.oneOf(['light', 'dark']).isRequired,
};
