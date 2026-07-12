import React from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const DashboardCharts = ({ data }) => {
  if (!data) return null;

  // Status Distribution Chart
  const statusLabels = data.statusDistribution?.map(item => item.label) || [];
  const statusValues = data.statusDistribution?.map(item => item.value) || [];
  const statusColors = data.statusDistribution?.map(item => item.color) || [];

  const statusChartData = {
    labels: statusLabels,
    datasets: [
      {
        data: statusValues,
        backgroundColor: statusColors,
        borderColor: '#151b2c',
        borderWidth: 2,
      },
    ],
  };

  // Daily Orders Chart
  const dailyLabels = data.dailyOrders?.map(item => item.day) || [];
  const dailyValues = data.dailyOrders?.map(item => item.orders) || [];

  const dailyChartData = {
    labels: dailyLabels,
    datasets: [
      {
        label: 'Orders Booked',
        data: dailyValues,
        backgroundColor: 'rgba(99, 102, 241, 0.65)',
        borderColor: '#6366f1',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  // Monthly Deliveries Chart
  const monthlyLabels = data.monthlyDeliveries?.map(item => item.month) || [];
  const monthlyDeliveries = data.monthlyDeliveries?.map(item => item.deliveries) || [];
  const monthlyRevenue = data.monthlyDeliveries?.map(item => item.revenue) || [];

  const monthlyChartData = {
    labels: monthlyLabels,
    datasets: [
      {
        label: 'Deliveries',
        data: monthlyDeliveries,
        borderColor: '#00f2fe',
        backgroundColor: 'rgba(0, 242, 254, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Revenue (₹/10)',
        data: monthlyRevenue.map(val => val / 10),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#9ca3af',
          font: { family: 'Plus Jakarta Sans', weight: '600' }
        }
      }
    },
    scales: {
      x: {
        grid: { color: '#262f4b' },
        ticks: { color: '#9ca3af' }
      },
      y: {
        grid: { color: '#262f4b' },
        ticks: { color: '#9ca3af' }
      }
    }
  };

  return (
    <div className="grid grid-cols-2 gap-4" style={{ marginTop: '24px' }}>
      <div className="card" style={{ height: '350px' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Status Distribution</h3>
        <div style={{ height: '260px', position: 'relative' }}>
          <Doughnut data={statusChartData} options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'right',
                labels: { color: '#9ca3af', font: { family: 'Plus Jakarta Sans' } }
              }
            }
          }} />
        </div>
      </div>

      <div className="card" style={{ height: '350px' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Daily Shipments</h3>
        <div style={{ height: '260px' }}>
          <Bar data={dailyChartData} options={chartOptions} />
        </div>
      </div>

      <div className="card" style={{ height: '350px', gridColumn: 'span 2' }}>
        <h3 style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>Monthly Growth & Revenue</h3>
        <div style={{ height: '260px' }}>
          <Line data={monthlyChartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
};

export default DashboardCharts;
