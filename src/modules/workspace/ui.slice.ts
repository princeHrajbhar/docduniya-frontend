import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type Theme = "light" | "dark";
type Preferences = { theme: Theme; sidebarCollapsed: boolean };

const STORAGE_KEY = "dd-ui";

/** Dashboard chrome: theme, sidebar and menu state. Theme and sidebar are remembered. */
export const uiSlice = createSlice({
  name: "ui",
  initialState: { theme: "light" as Theme, sidebarCollapsed: false, mobileOpen: false, closedGroups: {} as Record<string, boolean>, restored: false },
  reducers: {
    restore: (state, action: PayloadAction<Partial<Preferences>>) => {
      Object.assign(state, action.payload, { restored: true });
    },
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setMobileOpen: (state, action: PayloadAction<boolean>) => {
      state.mobileOpen = action.payload;
    },
    toggleGroup: (state, action: PayloadAction<string>) => {
      state.closedGroups[action.payload] = !state.closedGroups[action.payload];
    },
  },
});

export const { setTheme, toggleSidebar, setMobileOpen, toggleGroup } = uiSlice.actions;

export function readUiPreferences(): Partial<Preferences> {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function saveUiPreferences(state: ReturnType<typeof uiSlice.getInitialState>) {
  if (!state.restored) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: state.theme, sidebarCollapsed: state.sidebarCollapsed }));
}
