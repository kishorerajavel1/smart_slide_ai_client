import { configureStore, combineReducers, type AnyAction, type Reducer } from '@reduxjs/toolkit';
import commonReducer from './common/common.slice';

const appReducer = combineReducers({
    common: commonReducer
});

const rootReducer: Reducer = (state: ReturnType<typeof appReducer> | undefined, action: AnyAction) => {
    if (action.type === 'RESET_STORE') {
        return appReducer(undefined, action);
    }
    return appReducer(state, action);
};

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware(),
});

// 
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
