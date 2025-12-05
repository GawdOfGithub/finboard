"use client";
import React, { useState } from 'react';
import { X, Search, Check, RefreshCw } from 'lucide-react';
import { Plus } from 'lucide-react';
import { useDashboardStore } from '@/src/store/dashboardStore';
import { flattenObject } from '../../lib/jsonUtils';
import { v4 as uuidv4 } from 'uuid';

interface AddWidgetModalProps {
  onClose: () => void;
}

export  function AddWidgetModal({ onClose }: AddWidgetModalProps) {
  const addWidget = useDashboardStore((state) => state.addWidget);
  
  // Form State
  const [name, setName] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [interval, setInterval] = useState(30);
  const [displayMode, setDisplayMode] = useState<'card' | 'table' | 'chart'>('card');
  
  // API Data State
  const [isLoading, setIsLoading] = useState(false);
  const [apiData, setApiData] = useState<any>(null);
  const [availableFields, setAvailableFields] = useState<Record<string, any>>({});
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Handle "Test" Button
  const handleTestApi = async () => {
    if (!apiUrl) return;
    setIsLoading(true);
    try {
      const res = await fetch(apiUrl);
      const data = await res.json();
      setApiData(data);
      // Flatten the JSON to make it selectable (matches screenshot list style)
      setAvailableFields(flattenObject(data)); 
    } catch (error) {
      alert("Failed to fetch API");
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Handle "Add Widget" Final Submit
  const handleAddWidget = () => {
    if (!name || !selectedField) return;

    const newWidget = {
      id: uuidv4(),
      type: displayMode,
      position: { x: 0, y: 0, w: 3, h: 2 }, // Default size
      config: {
        label: name,
        apiUrl,
        dataKey: selectedField, // The path selected (e.g., "data.rates.BTC")
        refreshInterval: interval,
      },
    };

    addWidget(newWidget);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-[#0F1219] w-full max-w-2xl rounded-xl border border-gray-800 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <h2 className="text-xl font-bold text-white">Add New Widget</h2>
          <button onClick={onClose}><X className="text-gray-400 hover:text-white" /></button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
          
          {/* Widget Name */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Widget Name</label>
            <input 
              className="w-full bg-[#1A1D26] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-green-500"
              placeholder="e.g., Bitcoin Price Tracker"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* API URL */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">API URL</label>
            <div className="flex gap-2">
              <input 
                className="flex-1 bg-[#1A1D26] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-green-500"
                placeholder="https://api.coingecko.com/..."
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
              />
              <button 
                onClick={handleTestApi}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 text-white px-6 rounded-lg font-medium transition disabled:opacity-50"
              >
                {isLoading ? <RefreshCw className="animate-spin" /> : 'Test'}
              </button>
            </div>
          </div>

          {/* Success Message (Matches screenshot 6) */}
          {apiData && (
            <div className="bg-green-900/30 border border-green-800 text-green-400 p-3 rounded-lg text-sm flex items-center gap-2">
              <Check size={16} />
              API connection successful! {Object.keys(availableFields).length} fields found.
            </div>
          )}

          {/* Refresh Interval */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Refresh Interval (seconds)</label>
            <input 
              type="number"
              className="w-full bg-[#1A1D26] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-green-500"
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value))}
            />
          </div>

          {/* Display Mode Selector */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Display Mode</label>
            <div className="flex gap-2">
              {['card', 'table', 'chart'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setDisplayMode(mode as any)}
                  className={`px-4 py-2 rounded-lg border text-sm capitalize ${
                    displayMode === mode 
                      ? 'bg-green-600 border-green-600 text-white' 
                      : 'border-gray-700 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* JSON Field Explorer (Matches Screenshot 6) */}
          {apiData && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-500" size={18} />
                <input 
                  className="w-full bg-[#1A1D26] border border-gray-700 rounded-lg pl-10 p-3 text-white focus:outline-none"
                  placeholder="Search fields..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="border border-gray-700 rounded-lg max-h-60 overflow-y-auto">
                <div className="bg-[#1A1D26] p-2 text-xs text-gray-400 uppercase font-semibold sticky top-0">
                  Available Fields
                </div>
                {Object.entries(availableFields)
                  .filter(([key]) => key.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(([key, value]) => (
                  <div 
                    key={key} 
                    onClick={() => setSelectedField(key)}
                    className={`p-3 flex justify-between items-center cursor-pointer border-b border-gray-800 last:border-0 hover:bg-gray-800 transition ${
                      selectedField === key ? 'bg-green-900/20 border-l-2 border-l-green-500' : ''
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="text-gray-300 font-mono text-sm">{key}</span>
                      <span className="text-gray-500 text-xs truncate max-w-xs">{String(value)}</span>
                    </div>
                    {selectedField === key ? <Check size={16} className="text-green-500" /> : <Plus size={16} className="text-gray-500" />}
                  </div>
                ))}
              </div>

              {/* Selected Field Display */}
              {selectedField && (
                <div>
                  <label className="block text-gray-400 text-sm mb-2">Selected Field</label>
                  <div className="bg-[#1A1D26] border border-gray-700 p-3 rounded-lg text-green-400 font-mono text-sm flex justify-between">
                    {selectedField}
                    <button onClick={() => setSelectedField(null)}><X size={16} /></button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-6 py-2 rounded-lg text-gray-400 hover:text-white transition">Cancel</button>
          <button 
            onClick={handleAddWidget}
            disabled={!selectedField}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add Widget
          </button>
        </div>
      </div>
    </div>
  );
}