import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("png");
Config.setConcurrency(4);
Config.setChromiumOpenGlRenderer("swangle");
Config.setBrowserExecutable(
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
);
