import React from 'react';

interface SummaryCardProps {
  title: string;
  value: number;
  currency: string;
  icon: React.ReactNode;
  colorClass: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, currency, icon, colorClass }) => {
  const formattedValue = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

  return (
    <div className={`bg-white p-6 rounded-2xl shadow-md flex items-center space-x-4 border border-slate-200`}>
      <div className={`p-3 rounded-full ${colorClass}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900">{formattedValue}</p>
      </div>
    </div>
  );
};

export default SummaryCard;