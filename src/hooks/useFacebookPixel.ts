import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { fbTrack } from "@/lib/fbpixel";

/**
 * Tracks a PageView on every client-side route change (SPA).
 * The initial PageView is fired from index.html.
 */
export const useFacebookPixel = () => {
  const location = useLocation();

  useEffect(() => {
    fbTrack("PageView");
  }, [location.pathname, location.search]);
};
