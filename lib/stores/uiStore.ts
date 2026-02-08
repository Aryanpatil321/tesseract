import { create } from 'zustand';

interface UIStore {
    isSidebarOpen: boolean;
    activeModal: string | null;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    setActiveModal: (id: string | null) => void;
}

export const useUIStore = create<UIStore>((set) => ({
    isSidebarOpen: false,
    activeModal: null,
    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
    setSidebarOpen: (open) => set({ isSidebarOpen: open }),
    setActiveModal: (id) => set({ activeModal: id }),
}));
