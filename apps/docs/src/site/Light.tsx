import { Shader, liquid, mesh, wake as wakeShader } from "@virtari-packages/react-shaders";
import "@virtari-packages/react-shaders/styles";
import type { BackdropProps } from "./Backdrop";

/** The shader behind a backdrop. Loaded apart, so the page never waits for it. */
export function Light({ name, wake, moving }: BackdropProps) {
  const motion = moving ? "auto" : "still";
  if (name === "wake") return <Shader fill shader={wakeShader} strength="vivid" motion={motion} params={wake} />;
  if (name === "hero") return <Shader fill shader={mesh} palette="spark" strength="vivid" motion={motion} />;
  return <Shader fill shader={liquid} strength="vivid" motion={motion} />;
}
