import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Widget } from '@/types'; // Ensure you have the types defined as before

interface DashboardState {
  widgets: Widget[];
  isEditMode: boolean;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  
  // Actions
  addWidget: (widget: Widget) => void;
  removeWidget: (id: string) => void;
  toggleEditMode: () => void; // <--- This was missing
  updateLayout: (layout: any[]) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      widgets: [],
      isEditMode: false,
      theme: 'dark', // Default to dark
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'dark' ? 'light' : 'dark'
      })),

      addWidget: (widget) => set((state) => ({ 
        widgets: [...state.widgets, widget] 
      })),

      removeWidget: (id) => set((state) => ({ 
        widgets: state.widgets.filter((w) => w.id !== id) 
      })),

      toggleEditMode: () => set((state) => ({ 
        isEditMode: !state.isEditMode 
      })),

      updateLayout: (layout) => set((state) => {
        // Syncs the React-Grid-Layout positions with our internal state
        const updatedWidgets = state.widgets.map((w) => {
          const newItem = layout.find((l) => l.i === w.id);
          return newItem ? { ...w, position: newItem } : w;
        });
        return { widgets: updatedWidgets };
      }),
    }),
    {
      name: 'finboard-storage',
    }
  )
);