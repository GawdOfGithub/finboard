"use client";
import React from 'react';
import { X, Trash2, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { useWidgetData } from '@/src/hooks/useWidgetData';
import { useDashboardStore } from '@/src/store/dashboardStore';
import { Widget } from '@/src/types'; // Ensure this matches your types definition
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface WidgetCardProps {
  widget: Widget;
}

export default function WidgetCard({ widget }: WidgetCardProps) {
  const { removeWidget, isEditMode } = useDashboardStore();
  const { config } = widget;
  
  // 1. Fetch Data
  const { value, isLoading, error } = useWidgetData(
    config.apiUrl, 
    config.dataKey, 
    config.refreshInterval
  );

  // 2. Format Value Helper
  const formatValue = (val: any) => {
    if (typeof val === 'number') {
      return val.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
    return String(val);
  };

  // 3. Render Content based on Type
  const renderContent = () => {
    if (isLoading) return <div className="text-gray-500 animate-pulse text-sm">Syncing...</div>;
    if (error) return <div className="text-red-500 text-xs">Connection Error</div>;
    if (value === null || value === undefined) return <div className="text-gray-600 text-xs">No Data</div>;

    switch (widget.type) {
      case 'card':
        return (
          <div className="flex flex-col justify-end h-full pb-2">
             <div className="flex items-end gap-2">
                <span className="text-4xl font-bold text-white tracking-tighter">
                  {formatValue(value)}
                </span>
             </div>
             <p className="text-xs text-gray-500 mt-1">Last updated: Just now</p>
          </div>
        );
      
      case 'table':
        return (
          <div className="overflow-auto h-full mt-2 w-full">
            <table className="w-full text-left text-sm text-gray-400">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="pb-1">Metric</th>
                  <th className="pb-1 text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {/* Displaying specific selected value */}
                <tr className="border-b border-gray-800/50">
                  <td className="py-2">{config.label}</td>
                  <td className="py-2 text-right text-white font-mono">{formatValue(value)}</td>
                </tr>
                {/* If we had more data points, we would map them here */}
              </tbody>
            </table>
          </div>
        );

      case 'chart':
        // NOTE: Since we are fetching a single point, we simulate a "sparkline" for visual effect.
        // In a real app, you would need an API that returns historical array data.
        const mockData = [
          { v: typeof value === 'number' ? value * 0.98 : 0 },
          { v: typeof value === 'number' ? value * 1.02 : 0 },
          { v: typeof value === 'number' ? value * 0.99 : 0 },
          { v: typeof value === 'number' ? value : 0 },
        ];
        
        return (
          <div className="h-full w-full mt-2 min-h-[100px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockData}>
                <defs>
                  <linearGradient id={`grad-${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="v" 
                  stroke="#10B981" 
                  fill={`url(#grad-${widget.id})`} 
                  strokeWidth={2} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1D26', borderColor: '#374151', color: '#fff' }} 
                  itemStyle={{ color: '#10B981' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );

      default:
        return <div className="text-white text-xl">{formatValue(value)}</div>;
    }
  };

  return (
    <div className="h-full w-full bg-[#1A1D26] rounded-xl border border-gray-800 p-5 flex flex-col relative group hover:border-gray-700 transition-all shadow-lg">
      
      {/* Widget Header */}
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className="bg-gray-800 p-1.5 rounded-md text-green-500">
             <Activity size={14} />
          </div>
          <h3 className="text-gray-300 text-sm font-medium">{config.label}</h3>
        </div>
        
        {/* Delete Button (Only visible in Edit Mode) */}
        {isEditMode && (
          <button 
            onMouseDown={(e) => {
               e.stopPropagation(); // Important: Stops the grid from dragging when you click delete
               removeWidget(widget.id);
            }}
            className="text-gray-600 hover:text-red-500 hover:bg-red-500/10 p-1 rounded transition-colors"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {/* Widget Content */}
      <div className="flex-1 min-h-0">
        {renderContent()}
      </div>
    </div>
  );
}