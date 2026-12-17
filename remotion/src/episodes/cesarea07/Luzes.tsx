import React from "react";

/** Luz frontal ampla para aproximar a pele do estúdio Blender da Bel. */
export const LuzesBel: React.FC = () => <>
  <hemisphereLight args={["#fff9ef", "#67878a", 1.1]} />
  <ambientLight intensity={0.4} />
  <directionalLight position={[-3, 5, -5]} intensity={3.2} color="#fff5ea" />
  <directionalLight position={[4, 2, -3]} intensity={1.3} color="#edf6ff" />
  <directionalLight position={[1, 4, 4]} intensity={1.5} color="#e4f0ff" />
</>;
