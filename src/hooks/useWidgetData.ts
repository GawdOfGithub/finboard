// src/hooks/useWidgetData.ts
import { useQuery } from '@tanstack/react-query';
import { get } from 'lodash'; 

const fetchData = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

export const useWidgetData = (apiUrl: string, dataKey: string, refreshInterval: number) => {
  const { data, error, isLoading } = useQuery({
    queryKey: ['widgetData', apiUrl], // Unique cache key per URL
    queryFn: () => fetchData(apiUrl),
    refetchInterval: refreshInterval * 1000, // Convert seconds to ms
    staleTime: 5000, // Data stays "fresh" for 5 seconds
    retry: 1,
  });

  // Extract the specific field the user selected (e.g., "market_data.current_price.usd")
  const value = data ? get(data, dataKey) : null;

  return { value, error, isLoading, rawData: data };
};