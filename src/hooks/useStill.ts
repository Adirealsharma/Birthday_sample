import { createContext, useContext } from "react";
export const Still = createContext(false);
export const useStill = () => useContext(Still);
