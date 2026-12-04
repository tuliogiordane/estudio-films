import React, { createContext, useContext } from "react";
import { T, type Timeline } from "./timeline";

// Lets the same 3D worlds run on different timelines (YouTube episode, Reels...).
const TLContext = createContext<Timeline>(T);
export const useTL = () => useContext(TLContext);
export const TLProvider: React.FC<{ value: Timeline; children: React.ReactNode }> = ({ value, children }) => (
  <TLContext.Provider value={value}>{children}</TLContext.Provider>
);
