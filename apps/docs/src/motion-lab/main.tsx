import { createRoot } from "react-dom/client";
import "../styles/global.css";
import "./lab.css";
import { MotionLab } from "./MotionLab";

createRoot(document.getElementById("root")!).render(<MotionLab />);
