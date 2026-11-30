# ytp-rotate - 油管视频旋转脚本

这是一款用于 YouTube 播放器的 Tampermonkey 脚本。原作者是 zhzLuke96，此 fork 由 Eterpy 维护。[原项目](https://github.com/zhzLuke96/ytp-rotate) · [Eterpy 维护版](https://github.com/Eterpy/ytp-rotate)

在已启用 Tampermonkey 的浏览器中打开安装链接，然后确认安装。**[一键安装 Eterpy 维护版](https://raw.githubusercontent.com/Eterpy/ytp-rotate/master/ytp-rotate.user.js)**

## 功能

- 旋转视频播放器视角
- 水平翻转视频
- 垂直翻转视频
- 打开和关闭全屏填充模式
- 打开和关闭画中画模式

## 用法

### 播放器底栏

点击旋转可顺时针转动 90°，悬停可查看当前角度。填充、水平翻转、垂直翻转和画中画都有独立按钮。空间较窄时，点击「⋯ 画面工具」可使用两个翻转和画中画。按 Esc 关闭工具面板。

### 全屏缩放与平移

在 macOS Chrome 全屏播放时，将指针移到要看的细节上。双指张合或 Ctrl + 滚轮可在 1× 至 4× 之间缩放。放大后，用双指向任意方向滑动画面即可平移，无需按下触控板。鼠标也可以滚动或按住左键拖动。平移到边缘后画面会停住。

按 R、点底栏的「1×」或双指捏回原倍率即可还原取景，并保留旋转、翻转和填充。还原后再下滑即可查看相关推荐。退出全屏或换视频也会还原取景。

### 右键偏好

四个开关初始均开启，Chrome 会在当前浏览器中记住选择。

- **启用 ytp-rotate**：控制整个脚本。关闭后可在右键菜单重新开启。
- **全屏局部缩放**：关闭时立即还原取景。
- **放大后双指平移**：关闭后仍可用鼠标拖动，普通滚动按推荐开关处理。
- **全屏下滑看推荐**：如果不想从视频画面下滑打开相关推荐，关闭这一项。已打开列表中的滚动照常可用。

## Issues
- [Github Issues](https://github.com/zhzLuke96/ytp-rotate/issues)
- [Greasyfork Feedback](https://greasyfork.org/zh-CN/scripts/375568-%E6%B2%B9%E7%AE%A1%E8%A7%86%E9%A2%91%E6%97%8B%E8%BD%AC/feedback)

## CHANGELOG
[here](CHANGELOG.md)

## License

MIT
