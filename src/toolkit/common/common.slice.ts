import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { nanoid } from "nanoid";

import type { PresentationRun, Spec, UploadedSource } from "@/types/presentation";

interface CommonState {
    theme: string;
    currentRun: PresentationRun | null;
    history: PresentationRun[];
}

type AddRunPayload = {
    spec: Spec;
    sources: UploadedSource[];
};


const initialState: CommonState = {
    theme: "light",
    currentRun: null,
    history: [],

}

const commonSlice = createSlice({
    name: "common",
    initialState,
    reducers: {
        setTheme: (state, action: PayloadAction<string>) => {
            state.theme = action.payload;
        },
        addRun: (state, action: PayloadAction<AddRunPayload>) => {
            const run: PresentationRun = {
                id: nanoid(),
                createdAt: Date.now(),
                spec: action.payload.spec,
                sources: action.payload.sources,
            };
            state.history.unshift(run);
            state.currentRun = run;
        },
        setCurrentRun: (state, action: PayloadAction<PresentationRun | null>) => {
            state.currentRun = action.payload;
        },
    },
})

export const { setTheme, addRun, setCurrentRun } = commonSlice.actions
export default commonSlice.reducer
