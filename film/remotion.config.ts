import { Config } from '@remotion/cli/config';

// Rendern ohne Grafikkarte (Server, CI): ANGLE mit Software-Rasterer
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(23);
Config.setPixelFormat('yuv420p');
Config.setConcurrency(2);
