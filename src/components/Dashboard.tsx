import { useMemo, useState } from 'react';
import Sidebar from './Sidebar';
import MetricCard from './MetricCard';
import BarChart from './BarChart';
import DonutChart from './DonutChart';
import './Dashboard.css';

type ChartDatum = Record<string, number | string>;

type BarSeries = {
  key: string;
  label?: string;
  color: string;
};

type CompanyHistoryEntry = {
  year: number;
  monthIndex: number;
  label: string;
  value: number;
};

type CompanyConfig = {
  name: string;
  color: string;
  series: BarSeries;
  history: CompanyHistoryEntry[];
  annualBaseline: number;
};

type ViewData = {
  subtitle: string;
  forecast: number;
  target: number;
  actual: number;
  metricLabels: {
    forecast: string;
    target: string;
    actual: string;
    percent: string;
  };
  barData: ChartDatum[];
  barSeries: BarSeries[];
  donutData: { name: string; value: number; color?: string }[];
};

type ScenarioKey = 'neutro' | 'otimista' | 'pessimista';
type ShortcutKey = 'overview' | 'history' | 'forecast' | 'vehicle';
type MetricFormat = 'currency' | 'percentage' | 'text';

type MetricDescriptor = {
  label: string;
  value: number;
  format: MetricFormat;
};

const companyNames = [
  'RBS TV',
  'G1',
  'GZH',
  'ATLTV',
  'Gaúcha',
  'Atlântida',
  '102.3',
  '92',
  'Zero Hora',
  'Diário Gaúcho',
  'Pioneiro',
  'Donna',
  'Destemperados',
];

const colorPalette = [
  '#5B9BD5',
  '#4472C4',
  '#2E5496',
  '#1f3f73',
  '#0d2d5b',
  '#89b7ff',
  '#66a0f4',
  '#3a7ad9',
  '#2c5ca8',
  '#163f7a',
  '#0f2a57',
  '#274c8f',
  '#5d84d5',
];

const monthLabels = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const currentYear = new Date().getFullYear();
const availableYears = [currentYear - 2, currentYear - 1, currentYear];

const scenarioMultipliers: Record<ScenarioKey, number> = {
  neutro: 1,
  otimista: 1.2,
  pessimista: 0.9,
};

const scenarioLabels: Record<ScenarioKey, string> = {
  neutro: 'Cenário Neutro',
  otimista: 'Cenário Otimista (+20%)',
  pessimista: 'Cenário Pessimista (-10%)',
};

const shortcutOptions: Record<ShortcutKey, string> = {
  overview: 'Visão Geral',
  history: 'Histórico de Vendas',
  forecast: 'Previsões',
  vehicle: 'Dashboards por Veículo',
};

const formatCurrency = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const buildBarDataset = (configs: CompanyConfig[], startYear: number): ChartDatum[] => {
  const selectedYears = availableYears.filter((year) => year >= startYear);

  return selectedYears.flatMap((year) =>
    monthLabels.map((month, monthIndex) => {
      const label = `${month}/${year}`;
      const entry: ChartDatum = { month: label };

      configs.forEach((config) => {
        const point = config.history.find(
          (item) => item.year === year && item.monthIndex === monthIndex
        );
        entry[config.name] = point ? point.value : 0;
      });

      return entry;
    })
  );
};

const scaleBarData = (data: ChartDatum[], series: BarSeries[], multiplier: number): ChartDatum[] =>
  data.map((entry) => {
    const scaled: ChartDatum = { ...entry };
    series.forEach((serie) => {
      const originalValue = entry[serie.key];
      if (typeof originalValue === 'number') {
        scaled[serie.key] = Math.max(0, Math.round(originalValue * multiplier));
      }
    });
    return scaled;
  });

const scaleDonutData = (
  data: { name: string; value: number; color?: string }[],
  multiplier: number
) =>
  data.map((slice) => ({
    ...slice,
    value: Math.max(0, Math.round(slice.value * multiplier)),
  }));

const formatMetricValue = (value: number, format: MetricFormat) => {
  if (format === 'currency') {
    return formatCurrency(value);
  }
  if (format === 'percentage') {
    return `${(value * 100).toFixed(1)}%`;
  }
  return String(value);
};

const Dashboard = () => {
  const [activeView, setActiveView] = useState('Dashboard Geral');
  const [activeScenario, setActiveScenario] = useState<ScenarioKey>('neutro');
  const [activeShortcut, setActiveShortcut] = useState<ShortcutKey>('overview');
  const [startYear, setStartYear] = useState<number>(availableYears[0]);

  const companyConfigs = useMemo<CompanyConfig[]>(() => {
    return companyNames.map((name, index) => {
      const color = colorPalette[index % colorPalette.length];
      const annualBaseline = 420_000 + index * 18_500;
      const history: CompanyHistoryEntry[] = availableYears.flatMap((year) =>
        monthLabels.map((month, monthIndex) => {
          const seasonalFactor = 1 + monthIndex * 0.045;
          const yearAdjustment = 1 + (year - currentYear) * 0.04;
          const baseValue = 220 + index * 35;
          const value = Math.round((baseValue + monthIndex * 18) * seasonalFactor * yearAdjustment);
          return {
            year,
            monthIndex,
            label: `${month}/${year}`,
            value,
          };
        })
      );

      return {
        name,
        color,
        series: { key: name, label: name, color },
        history,
        annualBaseline,
      };
    });
  }, []);

  const views = useMemo<Record<string, ViewData>>(() => {
    const companyViews = companyConfigs.reduce<Record<string, ViewData>>((acc, config) => {
      const filteredHistory = config.history.filter((item) => item.year >= startYear);
      const monthRatio = filteredHistory.length / 12;
      const forecast = config.annualBaseline * monthRatio;
      const target = forecast * 1.07;
      const actual = forecast * 0.82;

      acc[config.name] = {
        subtitle: `${config.name} • visão específica (${startYear} - ${currentYear})`,
        forecast,
        target,
        actual,
        metricLabels: {
          forecast: 'PREVISÃO TOTAL',
          target: 'META DO PERÍODO',
          actual: 'REALIZADO',
          percent: '% DA META',
        },
        barData: buildBarDataset([config], startYear),
        barSeries: [config.series],
        donutData: [
          {
            name: config.name,
            value: Math.round(actual),
            color: config.color,
          },
        ],
      };
      return acc;
    }, {});

    const totals = companyConfigs.reduce(
      (acc, config) => {
        const filteredHistory = config.history.filter((item) => item.year >= startYear);
        const monthRatio = filteredHistory.length / 12;
        const forecast = config.annualBaseline * monthRatio;
        acc.forecast += forecast;
        acc.target += forecast * 1.07;
        acc.actual += forecast * 0.82;
        return acc;
      },
      { forecast: 0, target: 0, actual: 0 }
    );

    const dashboardGeral: ViewData = {
      subtitle: `Portfólio completo do Grupo RBS (${startYear} - ${currentYear})`,
      forecast: totals.forecast,
      target: totals.target,
      actual: totals.actual,
      metricLabels: {
        forecast: 'PREVISÃO TOTAL',
        target: 'META CONSOLIDADA',
        actual: 'REALIZADO ATÉ AGORA',
        percent: '% MÉDIO DA META',
      },
      barData: buildBarDataset(companyConfigs, startYear),
      barSeries: companyConfigs.map((config) => config.series),
      donutData: companyConfigs.map((config) => {
        const filteredHistory = config.history.filter((item) => item.year >= startYear);
        const monthRatio = filteredHistory.length / 12;
        const actual = config.annualBaseline * monthRatio * 0.82;
        return {
          name: config.name,
          value: Math.round(actual),
          color: config.color,
        };
      }),
    };

    return {
      'Dashboard Geral': dashboardGeral,
      ...companyViews,
    };
  }, [companyConfigs, startYear]);

  const fallbackSeries: BarSeries = { key: activeView, label: activeView, color: '#5B9BD5' };
  const fallbackConfig: CompanyConfig = {
    name: activeView,
    color: '#5B9BD5',
    series: fallbackSeries,
    history: [],
    annualBaseline: 0,
  };
  const fallbackView: ViewData = {
    subtitle: `${activeView} • dados em preparação`,
    forecast: 0,
    target: 0,
    actual: 0,
    metricLabels: {
      forecast: 'PREVISÃO TOTAL',
      target: 'META DO PERÍODO',
      actual: 'REALIZADO',
      percent: '% DA META',
    },
    barData: buildBarDataset([fallbackConfig], startYear),
    barSeries: [fallbackSeries],
    donutData: [{ name: activeView, value: 0, color: '#5B9BD5' }],
  };

  const baseView = views[activeView] ?? fallbackView;
  const scenarioMultiplier = scenarioMultipliers[activeScenario];

  const adjustedForecast = Math.round(baseView.forecast * scenarioMultiplier);
  const adjustedTarget = Math.round(baseView.target * scenarioMultiplier);
  const adjustedActual = Math.round(baseView.actual * scenarioMultiplier);
  const percentValue = adjustedTarget === 0 ? 0 : adjustedActual / adjustedTarget;

  const metrics: MetricDescriptor[] = [
    {
      label: baseView.metricLabels.forecast,
      value: adjustedForecast,
      format: 'currency',
    },
    {
      label: baseView.metricLabels.target,
      value: adjustedTarget,
      format: 'currency',
    },
    {
      label: baseView.metricLabels.actual,
      value: adjustedActual,
      format: 'currency',
    },
    {
      label: baseView.metricLabels.percent,
      value: percentValue,
      format: 'percentage',
    },
  ];

  const scaledBarData = scaleBarData(baseView.barData, baseView.barSeries, scenarioMultiplier);
  const scaledDonutData = scaleDonutData(baseView.donutData, scenarioMultiplier);

  return (
    <div className="dashboard-container">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Dashboard de Previsão de Vendas</h1>
          <p className="dashboard-subtitle">
            {baseView.subtitle} • {scenarioLabels[activeScenario]}
          </p>
        </div>

        <div className="dashboard-toolbar">
          <div className="toolbar-group">
            <span className="toolbar-label">Simular cenário:</span>
            {Object.keys(scenarioMultipliers).map((scenarioKey) => {
              const key = scenarioKey as ScenarioKey;
              return (
                <button
                  key={key}
                  className={`toolbar-button ${activeScenario === key ? 'active' : ''}`}
                  onClick={() => setActiveScenario(key)}
                >
                  {scenarioLabels[key]}
                </button>
              );
            })}
          </div>
          <div className="toolbar-group">
            <span className="toolbar-label">Filtrar por ano:</span>
            {availableYears.map((year) => (
              <button
                key={year}
                className={`toolbar-button ${startYear === year ? 'active' : ''}`}
                onClick={() => setStartYear(year)}
              >
                {`${year} - ${currentYear}`}
              </button>
            ))}
          </div>
          <div className="toolbar-group">
            <span className="toolbar-label">Botões de atalho (mock):</span>
            {Object.keys(shortcutOptions).map((shortcutKey) => {
              const key = shortcutKey as ShortcutKey;
              return (
                <button
                  key={key}
                  className={`toolbar-button ${activeShortcut === key ? 'active' : ''}`}
                  onClick={() => setActiveShortcut(key)}
                >
                  {shortcutOptions[key]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="metrics-grid">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} label={metric.label} value={formatMetricValue(metric.value, metric.format)} />
          ))}
        </div>

        <div className="charts-container">
          <div className="chart-wrapper">
            <h2 className="chart-title">
              {activeView === 'Dashboard Geral'
                ? 'Previsão mensal consolidada'
                : `Previsão mensal • ${activeView}`}
            </h2>
            <BarChart data={scaledBarData} series={baseView.barSeries} />
          </div>
          <div className="chart-wrapper">
            <h2 className="chart-title">
              {activeView === 'Dashboard Geral'
                ? 'Participação por marca'
                : `Evolução histórica • ${activeView}`}
            </h2>
            <DonutChart data={scaledDonutData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
