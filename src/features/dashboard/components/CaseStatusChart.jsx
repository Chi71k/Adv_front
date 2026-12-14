import PropTypes from 'prop-types';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { tooltipProps } from './chartTheme';
import { chartThemeShape } from './chartPropTypes';

// Each status keeps the same color slot no matter which statuses are present
// (color follows the entity, not its rank). Counts are shown as direct labels.
export function CaseStatusChart({ data, theme }) {
  const visible = data.filter((d) => d.value > 0);
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Tooltip {...tooltipProps(theme)} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Pie
          data={visible}
          dataKey="value"
          nameKey="name"
          innerRadius={55}
          outerRadius={90}
          paddingAngle={2}
          label={({ x, y, value }) => (
            // labels use the text ink, not the series color (readability in both themes)
            <text
              x={x}
              y={y}
              fill={theme.tick}
              fontSize={12}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {value}
            </text>
          )}
          labelLine={false}
          isAnimationActive={false}
          stroke="none"
        >
          {visible.map((d) => (
            <Cell key={d.status} fill={theme.series[data.indexOf(d)]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

CaseStatusChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      status: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      value: PropTypes.number.isRequired,
    }),
  ).isRequired,
  theme: chartThemeShape.isRequired,
};
