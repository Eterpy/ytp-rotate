# ytp-rotate - YouTube Video Rotator UserScript

zhzLuke96 created the original YouTube player userscript. Eterpy maintains this fork. [Original project](https://github.com/zhzLuke96/ytp-rotate) · [Eterpy's fork](https://github.com/Eterpy/ytp-rotate)

Open the install link in a browser with Tampermonkey enabled, then confirm the installation. **[Install Eterpy's version](https://raw.githubusercontent.com/Eterpy/ytp-rotate/master/ytp-rotate.user.js)**

## Features
- Rotate the video player view 
- Flip video horizontally
- Flip video vertically
- Toggle fullscreen fill mode
- Toggle picture-in-picture mode

## Usage

### Player controls

Rotate turns the picture clockwise by 90°. Hover for the current angle. Fill, horizontal flip, vertical flip and picture-in-picture have their own buttons. When space is tight, open **⋯ Video tools** for the flips and picture-in-picture. Press Esc to close the panel.

### Fullscreen zoom and pan

In Chrome on macOS, point at a detail and pinch or use Ctrl + wheel to zoom between 1× and 4×. While zoomed in, slide two fingers in any direction to pan without pressing down. You can also scroll or drag with the primary mouse button. Panning stops at the picture edge.

Press R, click **1×**, or pinch back to the original scale to restore the view with its rotation, flips and fill. Scroll down at 1× to see related videos. Leaving fullscreen or switching videos also resets local zoom.

### Right-click preferences

All four switches start enabled. Your browser remembers each choice.

- **Enable ytp-rotate** controls the whole script. Right-click to enable it again.
- **Fullscreen zoom** restores the original framing when switched off.
- **Two-finger pan while zoomed** can be switched off to use ordinary scrolling for recommendations even while zoomed in. Mouse dragging remains available.
- **Scroll for fullscreen recommendations** can be switched off to block scrolling down on the video from opening recommendations. Scrolling inside an open list still works.

## Issues

- [Github Issues](https://github.com/zhzLuke96/ytp-rotate/issues)
- [Greasyfork Feedback](https://greasyfork.org/zh-CN/scripts/375568-%E6%B2%B9%E7%AE%A1%E8%A7%86%E9%A2%91%E6%97%8B%E8%BD%AC/feedback)

## CHANGELOG
[here](CHANGELOG.md)

## License
MIT
