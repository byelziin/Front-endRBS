import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './Chart.css';

type BarSeries = {
  key: string;
  label?: string;
  color: string;
};

type ChartDatum = Record<string, number | string>;

interface BarChartProps {
  data: ChartDatum[];
  series: BarSeries[];
}

const generateFallbackData = (series: BarSeries[]): ChartDatum[] => {
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return months.map((month) => {
    const base: ChartDatum = { month };
    series.forEach((s) => {
      base[s.key] = 0;
    });
    return base;
  });
};

const formatYAxis = (value: number) => {
  if (value >= 1000) {
    return `R$ ${(value / 1000).toFixed(1)}K`;
  }
  return `R$ ${value}K`;
};

const BarChart = ({ data, series }: BarChartProps) => {
  const safeData = data.length ? data : generateFallbackData(series);

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={350}>
        <RechartsBarChart data={safeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#d8e2f1" />
          <XAxis dataKey="month" stroke="#e6effc" />
          <YAxis stroke="#e6effc" tickFormatter={formatYAxis} />
          <Tooltip />
          <Legend />
          {series.map((serie) => (
            <Bar
              key={serie.key}
              dataKey={serie.key}
              fill={serie.color}
              name={serie.label ?? serie.key}
              maxBarSize={48}
              radius={[8, 8, 0, 0]}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BarChart;

