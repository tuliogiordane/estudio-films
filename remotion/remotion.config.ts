import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// 3D (three.js) needs a GPU-capable WebGL backend when rendering.
Config.setChromiumOpenGlRenderer("angle");
