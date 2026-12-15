import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(Flip, SplitText, ScrambleTextPlugin, DrawSVGPlugin, CustomEase, useGSAP);

export { CustomEase, DrawSVGPlugin, Flip, gsap, ScrambleTextPlugin, SplitText, useGSAP };
