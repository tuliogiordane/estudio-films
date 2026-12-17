import React from "react";
import { AbsoluteFill } from "remotion";
import * as C from "./Cenas";
export const Teste: React.FC<{ c: string }> = ({ c }) => <AbsoluteFill>{React.createElement((C as any)["Cena" + c])}</AbsoluteFill>;
