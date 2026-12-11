export type ModeFilter = "all" | "clinic" | "video";
export type SortOption = "relevance" | "rating" | "experience" | "fee-low" | "fee-high";

export type FinderFilters = {
  query: string;
  speciality: string;
  city: string;
  mode: ModeFilter;
  availableToday: boolean;
  sort: SortOption;
};

export const defaultFilters: FinderFilters = {
  query: "",
  speciality: "",
  city: "",
  mode: "all",
  availableToday: false,
  sort: "relevance",
};
