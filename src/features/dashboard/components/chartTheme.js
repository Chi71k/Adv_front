// Chart colors per UI theme. Categorical slots in a FIXED order (validated for
// color-vision deficiency); recessive grid/axis inks so data marks stand out.
export const CHART_THEME = {
  light: {
    series: ['#257de0', '#f47230', '#00b894', '#f2a600'],
    grid: '#e7e7e7',
    axis: '#c2c2c2',
    tick: '#666666',
    tooltipBg: '#ffffff',
  },
  dark: {
    series: ['#338ced', '#e76624', '#00a888', '#d28e05'],
    grid: '#303030',
    axis: '#474747',
    tick: '#9c9c9c',
    tooltipBg: '#191919',
  },
};

export const axisProps = (t) => ({
  stroke: t.axis,
  tick: { fill: t.tick, fontSize: 12 },
  tickLine: false,
});

export const tooltipProps = (t) => ({
  contentStyle: { background: t.tooltipBg, border: `1px solid ${t.axis}`, fontSize: 12 },
  cursor: { fill: t.grid, stroke: t.axis },
});
