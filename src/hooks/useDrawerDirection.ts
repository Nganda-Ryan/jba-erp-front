"use client";

import { useEffect, useState } from "react";

const MOBILE_DRAWER_QUERY = "(max-width: 767px)";

export type DrawerDirection = "bottom" | "right";

export function useDrawerDirection(): DrawerDirection {
  const [direction, setDirection] = useState<DrawerDirection>("right");

  useEffect(() => {
    const media = window.matchMedia(MOBILE_DRAWER_QUERY);
    const update = () => setDirection(media.matches ? "bottom" : "right");
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return direction;
}
