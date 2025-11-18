import { create } from 'zustand';

type ReportLoadingState = {
  isLoading: boolean;
  showLoading: () => void;
  hideLoading: () => void;
};

export const useReportLoadingStore = create<ReportLoadingState>()((set) => ({
  isLoading: false,
  showLoading: () => set({ isLoading: true }),
  hideLoading: () => set({ isLoading: false }),
}));

