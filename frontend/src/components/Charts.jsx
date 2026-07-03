import React from "react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, PieChart, Pie, Cell,
  BarChart, Bar, CartesianGrid,
} from "recharts";

const PIE_COLORS = ["#7c5cff", "#22d3ee", "#22c55e", "#eab308", "#f97316", "#ef4444"];

const tooltipStyle = {
  background: "#151b2e",
  border: "1px solid #232c45",
  borderRadius: 10,
  color: "#e6e9f2",
};

export function PerformanceArea({ data, height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="pv" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c5cff" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#7c5cff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="day" tick={{ fill: "#9aa4c0", fontSize: 11 }} interval={5} />
        <YAxis tick={{ fill: "#9aa4c0", fontSize: 11 }} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`$${v.toLocaleString()}`, "Value"]} />
        <Area type="monotone" dataKey="value" stroke="#7c5cff" strokeWidth={2} fill="url(#pv)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function AllocationPie({ data, height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={54} outerRadius={82} paddingAngle={3}>
          {data.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`$${v.toLocaleString()}`, n]} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ApyBar({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#232c45" vertical={false} />
        <XAxis dataKey="label" tick={{ fill: "#9aa4c0", fontSize: 11 }} />
        <YAxis tick={{ fill: "#9aa4c0", fontSize: 11 }} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, "APY"]} />
        <Bar dataKey="apy" radius={[6, 6, 0, 0]} fill="#22d3ee" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export { PIE_COLORS };
