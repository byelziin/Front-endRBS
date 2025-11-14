import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import './Chart.css';

type DonutDatum = {
  name: string;
  value: number;
  color?: string;
};

interface DonutChartProps {
  data: DonutDatum[];
  colors?: string[];
}

const defaultColors = ['#5B9BD5', '#4472C4', '#2E5496', '#1f3f73', '#0d2d5b'];

const DonutChart = ({ data, colors = defaultColors }: DonutChartProps) => {
  const safeData = data.length ? data : [{ name: 'Sem dados', value: 1 }];
  const palette = colors.length ? colors : defaultColors;

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={safeData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={false}
            outerRadius={120}
            innerRadius={60}
            dataKey="value"
          >
            {safeData.map((entry, index) => (
              <Cell
                key={`cell-${entry.name}-${index}`}
                fill={entry.color ?? palette[index % palette.length]}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DonutChart;


