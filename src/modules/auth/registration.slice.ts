import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type DoctorStep = "personal" | "professional";

/** Where a doctor is in the registration wizard. */
export const registrationSlice = createSlice({
  name: "registration",
  initialState: { doctorStep: "personal" as DoctorStep },
  reducers: {
    goToStep: (state, action: PayloadAction<DoctorStep>) => {
      state.doctorStep = action.payload;
    },
  },
  selectors: { selectDoctorStep: (state) => state.doctorStep },
});

export const { goToStep } = registrationSlice.actions;
export const { selectDoctorStep } = registrationSlice.selectors;
