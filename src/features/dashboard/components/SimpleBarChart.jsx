import PropTypes from 'prop-types';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { axisProps, tooltipProps } from './chartTheme';
import { chartThemeShape } from './chartPropTypes';

/** One-series bar chart, reused for the risk histogram and the top TLDs. */
export function SimpleBarChart({
  data,
  categoryKey,
  valueKey,
  valueName,
  theme,
  layout = 'horizontal',
}) {
  const vertical = layout === 'vertical';
  const category = { dataKey: categoryKey, type: 'category', ...axisProps(theme) };
  const value = { type: 'number', allowDecimals: false, ...axisProps(theme) };
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart
        data={data}
        layout={layout}
        margin={{ top: 8, right: 16, left: vertical ? 8 : -16, bottom: 0 }}
      >
        <CartesianGrid stroke={theme.grid} horizontal={!vertical} vertical={vertical} />
        {vertical ? <XAxis {...value} /> : <XAxis {...category} interval={0} fontSize={10} />}
        {vertical ? <YAxis {...category} width={90} /> : <YAxis {...value} />}
        <Tooltip {...tooltipProps(theme)} />
        <Bar
          name={valueName}
          dataKey={valueKey}
          fill={theme.series[0]}
          radius={vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]}
          maxBarSize={32}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

SimpleBarChart.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  categoryKey: PropTypes.string.isRequired,
  valueKey: PropTypes.string.isRequired,
  valueName: PropTypes.string.isRequired,
  theme: chartThemeShape.isRequired,
  layout: PropTypes.oneOf(['horizontal', 'vertical']),
};
