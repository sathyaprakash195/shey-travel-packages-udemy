import React from "react";

interface DashboardCardProps {
  label: string;
  value: number;
  description: string;
  showCurrency?: boolean;
}

function DashboardCard({
  label,
  value,
  description,
  showCurrency,
}: DashboardCardProps) {
  return (
    <div className="p-5 flex flex-col gap-6 border border-gray-500 bg-gray-50 items-center rounded-xl">
      <h1 className="text-sm font-bold text-primary">{label}</h1>
      <h1 className="text-5xl font-bold text-gray-700">
        {showCurrency ? `$ ${value}` : value}
      </h1>

      <p className="text-xs text-gray-600">{description}</p>
    </div>
  );
}

export default DashboardCard;
