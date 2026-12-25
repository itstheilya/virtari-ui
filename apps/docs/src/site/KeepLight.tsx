import { memo, useEffect, useState } from "react";
import { Backdrop } from "./Backdrop";

/**
 * Draws the site's shaders once in a box of one pixel when the browser is idle, and stays. The first draw compiles a
 * shader for the graphics card, and the shaders package gives its context back a few seconds after the last picture is
 * gone. With this the next page finds both ready, so its picture is there together with the page. It does not follow the
 * renders of the app, because every render of a shader draws it again.
 */
export const KeepLight = memo(function KeepLight({ glass }: { glass: boolean }) {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const start = () => setIdle(true);
    const timer = window.setTimeout(() => (window.requestIdleCallback ?? ((run: () => void) => run()))(start), 800);
    return () => window.clearTimeout(timer);
  }, []);
  if (!idle) return null;
  return <><div className="keep-light"><Backdrop name="wake" /></div>{glass && <div className="keep-light"><Backdrop /></div>}</>;
});
