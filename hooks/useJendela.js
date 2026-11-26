"use client";
import { useEffect, useState } from "react";

export function useJendela() {
  const [lebar, setLebar] = useState(() =>
    typeof window === "undefined" ? 1024 : window.innerWidth
  );

  useEffect(() => {
    const tanganiResize = () => setLebar(window.innerWidth);
    tanganiResize();
    window.addEventListener("resize", tanganiResize);
    return () => window.removeEventListener("resize", tanganiResize);
  }, []);

  return lebar;
}