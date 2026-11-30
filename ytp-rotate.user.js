// ==UserScript==
// @author          zhzLuke96
// @name            油管视频旋转
// @name:en         youtube player rotate
// @version         2.16
// @description     油管的视频旋转插件.
// @description:en  rotate youtube player.
// @namespace       https://github.com/zhzLuke96/ytp-rotate
// @match           https://www.youtube.com/*
// @run-at          document-start
// @grant           none
// @license         MIT
// @updateURL       https://raw.githubusercontent.com/Eterpy/ytp-rotate/master/ytp-rotate.user.js
// @downloadURL     https://raw.githubusercontent.com/Eterpy/ytp-rotate/master/ytp-rotate.user.js
// @supportURL      https://github.com/zhzLuke96/ytp-rotate/issues
// @icon            https://www.google.com/s2/favicons?sz=64&domain=youtube.com
// ==/UserScript==

/*
MIT License

Copyright (c) zhzluke96

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

;(async function () {
    "use strict"
    // Register before the player installs its fullscreen wheel handler.
    let zoom
    window.addEventListener("wheel", event => zoom?.wheel(event), { capture: true, passive: false })
    for (const [event, handler] of [
      ["pointerdown", "pointerDown"], ["pointermove", "pointerMove"], ["pointerup", "pointerUp"],
      ["pointercancel", "cancelDrag"], ["mouseup", "mouseUp"], ["click", "click"],
    ]) {
      window.addEventListener(event, input => zoom?.[handler](input), true)
    }
    if (document.readyState === "loading") {
      await new Promise(resolve => document.addEventListener("DOMContentLoaded", resolve, { once: true }))
    }
    const prefs = { enabled: true, zoom: true, pan: true, recommendations: true }
    function savePreference(key, enabled) {
      prefs[key] = enabled
      try { localStorage.setItem("ytp-rotate." + key, String(enabled)) } catch {}
    }
    for (const key of Object.keys(prefs)) {
      try { prefs[key] = localStorage.getItem("ytp-rotate." + key) !== "false" } catch {}
    }
    // assets
    const assets = {
      locals: {
        zh: {
          click_rotate: "点击顺时针旋转视频90°",
          toggle_plugin: "启用 ytp-rotate",
          rotate90: "旋转90°",
          cover_screen: "填充屏幕",
          flip_horizontal: "水平翻转",
          flip_vertical: "垂直翻转",
          reset_zoom: "还原局部缩放",
          tools: "画面工具",
          zoom: "全屏局部缩放",
          pan: "放大后双指平移",
          recommendations: "全屏下滑看推荐",
          PIP: "画中画",
          click_cover_screen: "点击 开/关 填充屏幕",
        },
        en: {
          click_rotate: "click to rotate video 90°",
          toggle_plugin: "Enable ytp-rotate",
          rotate90: "rotate 90°",
          cover_screen: "cover screen",
          flip_horizontal: "flip horizontal",
          flip_vertical: "flip vertical",
          reset_zoom: "Reset local zoom",
          tools: "Video tools",
          zoom: "Fullscreen zoom",
          pan: "Two-finger pan while zoomed",
          recommendations: "Scroll for fullscreen recommendations",
          PIP: "picture in picture",
          click_cover_screen: "click to on/off screen",
        },
      },
      icons: {
        rotate: `<svg style="transform: rotateX(180deg);" width="24px" height="24px" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="48" height="48" fill="white" fill-opacity="0.01"/>
        <path d="M4 24C4 35.0457 12.9543 44 24 44L19 39" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M44 24C44 12.9543 35.0457 4 24 4L29 9" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M30 41L7 18L18 7L41 30L30 41Z" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`,
        fullscreen: `<svg width="24px" height="24px" viewBox="0 0 17 17" xmlns="http://www.w3.org/2000/svg" class="si-glyph si-glyph-fullscreen"><g fill="currentColor" fill-rule="evenodd"><path class="si-glyph-fill" d="M3 5h12v8H3zM3.918 14.938H1v-2.876h1v1.98h1.918v.896ZM17 14.938h-2.938v-.896H16v-1.984h1v2.88ZM17 5.917h-1v-1.95h-1.943v-.946H17v2.896ZM2 5.938H1V3h2.938v.938H2v2Z"/></g></svg>`,
        flip_horizontal: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" fill="none" viewBox="0 0 24 24"><path fill="currentColor" d="M2 18.114V5.886c0-1.702 0-2.553.542-2.832.543-.28 1.235.216 2.62 1.205l1.582 1.13c.616.44.924.66 1.09.982C8 6.694 8 7.073 8 7.83v8.34c0 .757 0 1.136-.166 1.459-.166.323-.474.543-1.09.983l-1.582 1.13c-1.385.988-2.077 1.483-2.62 1.204C2 20.666 2 19.816 2 18.114ZM22 18.114V5.886c0-1.702 0-2.553-.542-2.832-.543-.28-1.235.216-2.62 1.205l-1.582 1.13c-.616.44-.924.66-1.09.982C16 6.694 16 7.073 16 7.83v8.34c0 .757 0 1.136.166 1.459.166.323.474.543 1.09.983l1.581 1.13c1.386.988 2.078 1.483 2.62 1.204.543-.28.543-1.13.543-2.832Z"/><path fill="currentColor" fill-rule="evenodd" d="M12 1.25a.75.75 0 0 1 .75.75v4a.75.75 0 0 1-1.5 0V2a.75.75 0 0 1 .75-.75Zm0 8a.75.75 0 0 1 .75.75v4a.75.75 0 0 1-1.5 0v-4a.75.75 0 0 1 .75-.75Zm0 8a.75.75 0 0 1 .75.75v4a.75.75 0 0 1-1.5 0v-4a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd"/></svg>`,
        flip_vertical: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" fill="none" viewBox="0 0 24 24"><path fill="currentColor" d="M18.114 22H5.886c-1.702 0-2.553 0-2.832-.542-.28-.543.216-1.235 1.205-2.62l1.13-1.582c.44-.616.66-.924.982-1.09C6.694 16 7.073 16 7.83 16h8.34c.757 0 1.136 0 1.459.166.323.166.543.474.983 1.09l1.13 1.581c.988 1.386 1.483 2.078 1.204 2.62-.28.543-1.13.543-2.832.543ZM18.114 2H5.886c-1.702 0-2.553 0-2.832.542-.28.543.216 1.235 1.205 2.62l1.13 1.582c.44.616.66.924.982 1.09C6.694 8 7.073 8 7.83 8h8.34c.757 0 1.136 0 1.459-.166.323-.166.543-.474.983-1.09l1.13-1.582c.988-1.385 1.483-2.077 1.204-2.62C20.666 2 19.816 2 18.114 2Z"/><path fill="currentColor" fill-rule="evenodd" d="M1.25 12a.75.75 0 0 1 .75-.75h4a.75.75 0 0 1 0 1.5H2a.75.75 0 0 1-.75-.75Zm8 0a.75.75 0 0 1 .75-.75h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1-.75-.75Zm8 0a.75.75 0 0 1 .75-.75h4a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1-.75-.75Z" clip-rule="evenodd"/></svg>`,
        pip: `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 24 24"><path fill="none" d="M0 0h24v24H0z"/><path fill="currentColor" d="M21 3a1 1 0 0 1 1 1v7h-2V5H4v14h6v2H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h18zm0 10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h8zm-1 2h-6v4h6v-4z"/></svg>`,
      },
    }
    const constants = {
      version: GM_info.script.version,
      user_lang:
        (
          navigator.language ||
          navigator.browserLanguage ||
          navigator.systemLanguage
        ).toLowerCase() || "",
      style_rule_name: "ytp_player_rotate_user_js",
    }
  
    const i18n = (x) =>
      assets.locals[constants.user_lang.includes("zh") ? "zh" : "en"][x] || x
  
    function $css(style_obj, important = true) {
      return (
        Object.entries(style_obj || {})
          // transform用array储存属性
          .map(([k, v]) => [k, Array.isArray(v) ? v.join(" ") : v])
          .map(([k, v]) => `${k}:${v} ${important ? "!important" : ""};`)
          .join("\n")
      )
    }
  
    // NOTE: 为了解决 `This document requires 'TrustedHTML' assignment.` 问题
    // 首先，检查 trustedTypes 是否可用
    let trusted_policy = null
    if (window.trustedTypes) {
      // 如果默认策略不存在，创建一个新的默认策略
      if (!window.trustedTypes.defaultPolicy) {
        try {
          window.trustedTypes.createPolicy("default", {
            createHTML: (string, sink) => {
              return string
            },
          })
        } catch (error) {
          console.error("Failed to create default Trusted Types policy:", error)
        }
      }
  
      // 如果默认策略存在但没有 createHTML 方法，尝试添加这个方法
      if (
        window.trustedTypes.defaultPolicy &&
        !window.trustedTypes.defaultPolicy.createHTML
      ) {
        try {
          Object.defineProperty(window.trustedTypes.defaultPolicy, "createHTML", {
            value: function (string, sink) {
              return string
            },
            writable: false,
            enumerable: true,
            configurable: false,
          })
        } catch (error) {
          console.error(
            "Failed to add createHTML to default Trusted Types policy:",
            error
          )
        }
      }
  
      try {
        trusted_policy = window.trustedTypes.createPolicy("safe", {
          createHTML: (string, sink) => {
            return string
          },
        })
      } catch (error) {
        console.error("Failed to create default Trusted Types policy:", error)
      }
    }
  
    /**
     * @param {string} string
     * @returns {string | TrustedHTML}
     */
    function trusted_html(string) {
      if (window.trustedTypes?.defaultPolicy?.createHTML) {
        try {
          return window.trustedTypes.defaultPolicy.createHTML(string)
        } catch (error) {
          // console.error("Failed to create trusted HTML:", error);
        }
        try {
          if (trusted_policy) {
            return trusted_policy.createHTML(string)
          }
        } catch (error) {
          // console.error("Failed to create trusted HTML:", error);
        }
      }
      return string
    }
  
    class YtpPlayer {
      ui = new YtpPlayerUI()
      rotate_transform = new RotateTransform()
      listeners = new AbortController()

      constructor(root, video) {
        this.$video = video
        this.ui.mount(video, root)
        this.rotate_transform.mount(video, root)
        if (prefs.enabled) this.enable()
        else this.disable()

        this.resizeObserver = new ResizeObserver(() => this.update())
        this.resizeObserver.observe(root)
        const options = { signal: this.listeners.signal }
        video.addEventListener("resize", () => this.update(), options)
        document.addEventListener("yt-navigate-finish", () => this.update(), options)
      }

      unmount() {
        this.listeners.abort()
        this.resizeObserver.disconnect()
        this.ui.unmount()
        this.rotate_transform.unmount()
      }

      enable() {
        this.enabled = true
        this.ui.enable()
        this.rotate_transform.enable()
  
        this.update()
      }
  
      disable() {
        this.enabled = false
        zoom?.reset()
        this.ui.disable()
        this.rotate_transform.disable()
        this.rotate_transform.reset()
  
        this.update()
      }
  
      update() {
        if (!this.enabled || !this.ui.$player.clientWidth) return
        this.rotate_transform.update()
        this.ui.update()
      }
    }

    class YtpPlayerUI {
      key2dom = {}
      enabled = true
  
      elements = []
  
      menuitems = []
  
      constructor() {
        // pass
      }
  
      mount($video, $player) {
        if (!($video instanceof HTMLVideoElement)) {
          throw new Error("$video must be a HTMLVideoElement")
        }
        if (!($player instanceof HTMLElement)) {
          throw new Error("$player must be a HTMLElement")
        }
        this.$video = $video
        this.$player = $player
      }
  
      unmount() {
        this.disable()
        window.removeEventListener("contextmenu", this.open_menu, true)
        cancelAnimationFrame(this.menu_frame)
        for (const element of this.elements) {
          element.remove()
        }
        this.elements = []
        this.disposeToolbar?.()
        this.menuitems = []
        this.key2dom = {}
      }
  
      enable() {
        this.enabled = true
        // for (const dom of Object.values(this.key2dom)) {
        //   dom.hidden = false;
        // }
      }
  
      disable() {
        this.enabled = false
  
        // NOTE 因为隐藏之后menu container不会resize所以算了不隐藏了...
        // for (const [key, dom] of Object.entries(this.key2dom)) {
        //   if (key === "menu_toggle_plugin") continue;
        //   dom.hidden = true;
        // }
      }
  
      update() {
        this.refreshToolbar?.()
        for (const item of Object.values(this.menuitems)) {
          item.on_update?.()
        }
      }

      // YouTube may create the popup after the event, or reuse a hidden one.
      open_menu = (event) => {
        if (!event.composedPath().includes(this.$player)) return
        cancelAnimationFrame(this.menu_frame)
        const deadline = performance.now() + 3000
        const mount = () => {
          const selector = ".ytp-contextmenu, .ytp-delhi-modern-contextmenu"
          for (const popup of document.querySelectorAll(selector)) {
            const owner = popup.closest(".html5-video-player")
            if (owner && owner !== this.$player) continue
            if (!popup.getClientRects().length || getComputedStyle(popup).visibility === "hidden") continue
            const list = popup.querySelector(".ytp-panel-menu") ||
              popup.querySelector('[role^="menuitem"], .ytp-menuitem')?.parentElement
            if (!list) continue

            for (const { $element } of this.menuitems) {
              if ($element.parentElement === list) continue
              // A cloned menu keeps our data attributes but loses its listeners.
              const key = $element.dataset.ytpRotateMenu
              const clone = list.querySelector(`[data-ytp-rotate-menu="${key}"]`)
              if (clone) clone.replaceWith($element)
              else list.appendChild($element)
            }
            this.update()

            // Some layouts keep the original popup height after items are added.
            const panel = list.closest(".ytp-panel") || popup
            panel.style.removeProperty("max-height")
            const top = popup.getBoundingClientRect().top
            const available = Math.min(popup.clientHeight || innerHeight, innerHeight - top)
            if (available > 0) panel.style.maxHeight = available + "px"
            panel.style.overflowY = "auto"
            return
          }
          if (performance.now() < deadline) this.menu_frame = requestAnimationFrame(mount)
        }
        this.menu_frame = requestAnimationFrame(mount)
      }

      add_menu({ label, content, icon, on_click, key, on_update }) {
        const $element = document.createElement("div")
        $element.className = "ytp-menuitem"
        $element.dataset.ytpRotateMenu = key
        $element.tabIndex = 0
        $element.setAttribute("role", content === undefined ? "menuitemcheckbox" : "menuitem")

        const $icon = document.createElement("div")
        $icon.className = "ytp-menuitem-icon"
        $icon.innerHTML = trusted_html(icon)
        const $label = document.createElement("div")
        $label.className = "ytp-menuitem-label"
        $label.textContent = label
        const $content = document.createElement("div")
        $content.className = "ytp-menuitem-content"
        if (content === undefined) {
          const checkbox = document.createElement("div")
          checkbox.className = "ytp-menuitem-toggle-checkbox"
          $content.appendChild(checkbox)
        } else {
          $content.textContent = content
        }
        $element.append($icon, $label, $content)
        $element.addEventListener("click", async (ev) => {
          try {
            await on_click(ev)
            this.update()
          } catch (error) {
            console.error("[ytp-rotate]", error)
          }
        })
        $element.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault()
            ev.stopPropagation()
            $element.click()
          }
        })
        this.elements.push($element)
        this.key2dom[key] = $element
        this.menuitems.push({ $element, on_update: () => on_update({ $element, $content }) })
      }
    }
  
    class RotateTransform {
      status = {
        rotate: 0, // 0 1 2 3 => 0 90 180 270
        horizontal: false,
        vertical: false,
        // 类似于background-image的cover，但是会居中
        cover_screen: false,
      }
  
      styles = {
        transform: [],
      }
      $style = document.createElement("style")
      base_transform = ""
  
      constructor() {
        this.enable()
      }
  
      isNoneEffect() {
        const { rotate, horizontal, vertical, cover_screen } = this.status
        return (
          rotate === 0 &&
          horizontal === false &&
          vertical === false &&
          cover_screen === false
        )
      }
  
      mount($video, $player) {
        if (!($video instanceof HTMLVideoElement)) {
          throw new Error("$video must be a HTMLVideoElement")
        }
        if (!($player instanceof HTMLElement)) {
          throw new Error("$player must be a HTMLElement")
        }
        const computed_style = window.getComputedStyle($video)
        const inline_transform = this.sanitize_transform($video.style.transform)
        const computed_transform = this.sanitize_transform(
          computed_style?.transform
        )
        this.base_transform = inline_transform || computed_transform || ""
  
        this.$video = $video
        this.$player = $player
  
        $video.classList.add(constants.style_rule_name)
      }
  
      unmount() {
        this.disable()
        this.$video.classList.remove(constants.style_rule_name)
        this.$video = null
        this.$player = null
      }
  
      updateRule(overwrite_str) {
        console.log("this.$video.style.height", this.$video.style.height)
        const cssText =
          overwrite_str === undefined
            ? $css({
                ...this.styles,
                height: `${
                  Number(this.$video.style.height.replace("px", "")) + 5
                }px`,
              })
            : overwrite_str
        this.$style.innerHTML = trusted_html(
          `.${constants.style_rule_name}{${cssText}}`
        )
        if (zoom?.video && zoom.video === this.$video) zoom.move(0, 0)
      }
  
      /**
       * 计算缩放值K
       */
      calcScaleK() {
        const { $player, $video } = this
        if (!$player || !$video) {
          throw new Error("can't find player or video element")
        }
        const [pw, ph] = [$player.clientWidth, $player.clientHeight]
        let [w, h] = [$video.clientWidth, $video.clientHeight]
        // 这里替换是因为旋转之后等于 wh 对调
        if (this.status.rotate % 2 == 1) {
          ;[w, h] = [h, w]
        }
  
        if (this.status.cover_screen) {
          // 适配w的面积
          const fit_w_size = pw * (pw / w) * h
          // 适配h的面积
          const fit_h_size = ph * (ph / h) * w
          if (fit_h_size > fit_w_size) {
            return ph / h
          } else {
            return pw / w
          }
        }
  
        // NOTE: 下面这个写的有点懵逼，忘记怎么算的了不改了，能用...
        // pw === w
        if (~~((pw * h) / w) <= h) {
          // 💥💥💥
          return pw / w
        }
        // ph === h
        return ph / h
      }
  
      update() {
        const { $player, $video } = this
        if (!$player || !$video) {
          throw new Error("can't find player or video element")
        }
        if (this.isNoneEffect()) {
          // 清空副作用
          this.updateRule("")
          return
        }
  
        const scaleK = this.calcScaleK()
        const inline_transform = this.sanitize_transform(
          this.$video?.style.transform
        )
        if (inline_transform) {
          this.base_transform = inline_transform
        }
        const transform_arr = [
          `rotate(${this.status.rotate * 90}deg)`,
          `scale(${scaleK})`,
        ]
        const append_transform = (text) => transform_arr.push(text)
        if (this.status.horizontal) {
          if (this.status.rotate % 2 == 1) append_transform("rotateX(180deg)")
          else append_transform("rotateY(180deg)")
        }
        if (this.status.vertical) {
          if (this.status.rotate % 2 == 1) append_transform("rotateY(180deg)")
          else append_transform("rotateX(180deg)")
        }
        const base_transform = this.base_transform
        if (base_transform) {
          transform_arr.push(base_transform)
        }
        this.styles.transform = transform_arr.filter((text) =>
          Boolean(text?.trim())
        )
  
        this.updateRule()
      }
  
      sanitize_transform(transform) {
        if (!transform) {
          return ""
        }
        const sanitized = transform.replace(/\s*!important\s*/g, "").trim()
        if (!sanitized || sanitized === "none") {
          return ""
        }
        const normalized = sanitized.replace(/\s+/g, "")
        const identity_matrices = [
          "matrix(1,0,0,1,0,0)",
          "matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)",
        ]
        if (identity_matrices.includes(normalized)) {
          return ""
        }
        return sanitized
      }
  
      enabled = true
      enable() {
        this.enabled = true
        document.getElementsByTagName("head")[0].appendChild(this.$style)
      }
  
      disable() {
        this.enabled = false
        this.$style.remove()
      }
  
      rotate() {
        if (!this.enabled) return
        this.status.rotate = (this.status.rotate + 1) % 4
        this.update()
  
        return this.status.rotate
      }
  
      toggle_horizontal() {
        if (!this.enabled) return
        this.status.horizontal = !this.status.horizontal
        this.update()
        return this.status.horizontal
      }
  
      toggle_vertical() {
        if (!this.enabled) return
        this.status.vertical = !this.status.vertical
        this.update()
        return this.status.vertical
      }
  
      toggle_cover_screen() {
        if (!this.enabled) return
        this.status.cover_screen = !this.status.cover_screen
        this.update()
        return this.status.cover_screen
      }
  
      reset() {
        this.status.rotate = 0
        this.status.horizontal = false
        this.status.vertical = false
        this.update()
        return this.status
      }
    }
  
    class FullscreenZoom {
      factor = 1
      x = 0
      y = 0
      video = null
      drag = null
      draggedClick = null

      constructor(player) {
        this.player = player
        const style = document.createElement("style")
        style.textContent = `
          video.ytp-rotate-zoomed {
            scale: var(--ytp-rotate-zoom);
            translate: var(--ytp-rotate-x) var(--ytp-rotate-y);
          }`
        document.head.append(style)
        const signal = player.listeners.signal
        signal.addEventListener("abort", () => style.remove(), { once: true })
        window.addEventListener("blur", this.cancelDrag, { signal })
        window.addEventListener("keydown", this.keyDown, { signal, capture: true })
        document.addEventListener("fullscreenchange", () => this.reset(), { signal })
        document.addEventListener("yt-navigate-start", () => this.reset(), { signal })
        player.ui.$player.addEventListener("loadstart", event => {
          if (event.target === this.video) this.reset()
        }, { signal, capture: true })
      }

      get active() {
        const root = this.player.ui.$player
        return this.player.enabled && document.fullscreenElement?.contains(root)
      }

      onVideo(event) {
        if (!this.active) return false
        const target = event.target
        const video = this.player.$video
        if (target === video) return true
        if (target !== video.parentElement && target !== this.player.ui.$player) return false
        const rect = video.getBoundingClientRect()
        return event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom
      }

      reset() {
        this.cancelDrag()
        if (!this.video) return
        this.video.classList.remove("ytp-rotate-zoomed")
        for (const name of ["--ytp-rotate-zoom", "--ytp-rotate-x", "--ytp-rotate-y"]) {
          this.video.style.removeProperty(name)
        }
        this.video = null
        this.factor = 1
        this.x = this.y = 0
        this.player.ui.refreshToolbar?.()
      }

      wheel(event) {
        if (!this.onVideo(event)) return
        const pan = !event.ctrlKey && this.factor > 1 && prefs.pan
        if (event.ctrlKey && !prefs.zoom) return
        const blockRecommendations = !prefs.recommendations && event.deltaY > 0
        if (!event.ctrlKey && !pan && !blockRecommendations) return
        // Retain pinches and pan momentum at the limits; the next scroll is routed afresh.
        event.stopImmediatePropagation()
        if (event.cancelable) event.preventDefault()
        const viewport = this.player.ui.$player.getBoundingClientRect()
        const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.height : 1
        if (!event.ctrlKey) {
          if (pan) this.move(-event.deltaX * unit, -event.deltaY * unit)
          return
        }
        const next = Math.max(1, Math.min(4, this.factor * Math.exp(-event.deltaY * unit * 0.005)))
        if (next === this.factor) return
        if (next === 1) return this.reset()

        const wasUnzoomed = this.factor === 1
        this.video = this.player.$video
        const before = this.video.getBoundingClientRect()
        const ratio = next / this.factor
        this.factor = next
        if (wasUnzoomed) this.player.ui.refreshToolbar?.()
        this.video.style.setProperty("--ytp-rotate-zoom", String(next))
        this.video.classList.add("ytp-rotate-zoomed")
        const after = this.video.getBoundingClientRect()
        this.move(
          event.clientX + (before.left - event.clientX) * ratio - after.left,
          event.clientY + (before.top - event.clientY) * ratio - after.top
        )
      }

      move(dx, dy) {
        const rect = this.video.getBoundingClientRect()
        const view = this.player.ui.$player.getBoundingClientRect()
        let width = rect.width
        let height = rect.height
        // For letterboxed video the painted image is smaller than the element.
        if (this.video.videoHeight && getComputedStyle(this.video).objectFit === "contain") {
          let aspect = this.video.videoWidth / this.video.videoHeight
          if (this.player.rotate_transform.status.rotate % 2) aspect = 1 / aspect
          width = Math.min(rect.width, rect.height * aspect)
          height = Math.min(rect.height, rect.width / aspect)
        }
        const bounded = (delta, center, size, start, length) => {
          const margin = Math.max(0, (size - length) / 2)
          const middle = start + length / 2
          return Math.min(middle + margin, Math.max(middle - margin, center + delta)) - center
        }
        this.x += bounded(dx, rect.left + rect.width / 2, width, view.left, view.width)
        this.y += bounded(dy, rect.top + rect.height / 2, height, view.top, view.height)
        this.video.style.setProperty("--ytp-rotate-x", this.x + "px")
        this.video.style.setProperty("--ytp-rotate-y", this.y + "px")
      }

      pointerDown = event => {
        this.cancelDrag()
        if (event.button !== 0 || this.factor === 1 || !this.onVideo(event)) return
        this.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
      }

      pointerMove = event => {
        const drag = this.drag
        if (!drag || drag.id !== event.pointerId) return
        if (!(event.buttons & 1)) return this.cancelDrag()
        const dx = event.clientX - drag.x
        const dy = event.clientY - drag.y
        if (!drag.moved && Math.hypot(dx, dy) <= 5) return
        if (!drag.moved && this.video.isConnected) this.video.setPointerCapture(event.pointerId)
        drag.moved = true
        this.move(dx, dy)
        drag.x = event.clientX
        drag.y = event.clientY
        event.stopImmediatePropagation()
        event.preventDefault()
      }

      pointerUp = event => {
        if (this.drag?.id !== event.pointerId) return
        if (this.drag.moved) {
          this.draggedClick = event.pointerId
          event.preventDefault()
          event.stopImmediatePropagation()
        }
        this.drag = null
      }

      cancelDrag = () => {
        if (this.drag && this.video?.hasPointerCapture(this.drag.id)) {
          this.video.releasePointerCapture(this.drag.id)
        }
        this.drag = null
        this.draggedClick = null
      }

      mouseUp = event => {
        if (event.button === 0 && this.draggedClick !== null) event.stopImmediatePropagation()
      }

      click = event => {
        if (this.draggedClick === null || event.detail === 0) return
        this.draggedClick = null
        event.preventDefault()
        event.stopImmediatePropagation()
      }

      keyDown = event => {
        if (this.factor === 1 || !this.active || event.key.toLowerCase() !== "r" ||
            event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
            event.target.isContentEditable ||
            event.target.closest?.("input, textarea, select, [role=menu], .ytp-popup")) return
        if ([...document.querySelectorAll(".ytp-popup")].some(el => el.checkVisibility())) return
        event.preventDefault()
        event.stopImmediatePropagation()
        this.reset()
      }
    }

    function mountToolbar(player, zoom) {
      const root = player.ui.$player
      const bar = document.createElement("div")
      bar.className = "ytpr-bar"
      const tools = document.createElement("div")
      tools.id = "ytpr-tools"
      tools.setAttribute("role", "group")
      tools.setAttribute("aria-label", i18n("tools"))

      const style = document.createElement("style")
      style.textContent = `
        .ytpr-bar, #ytpr-tools:not([popover]) {display:inline-flex;align-items:center;height:100%;vertical-align:top}
        .ytpr-bar button {display:inline-flex;align-items:center;justify-content:center;width:40px;color:white;fill:currentColor}
        .ytpr-bar button svg {width:22px;height:22px}
        .ytpr-bar [aria-pressed=true] {box-shadow:inset 0 -3px #f44}
        .ytpr-bar[hidden], .ytpr-bar [hidden], #ytpr-tools:not([popover]) span {display:none!important}
        #ytpr-tools:popover-open {position:fixed;inset:auto;margin:0;display:grid;padding:6px;border:0;border-radius:8px;background:#242424;color:white}
        #ytpr-tools[popover] button {width:100%;height:36px;justify-content:flex-start;gap:10px;padding:0 12px;font:14px sans-serif}
        #ytpr-tools button:focus-visible {outline:2px solid white;outline-offset:-2px}
      `
      document.head.append(style)

      function button(parent, id, label, image, action) {
        const el = document.createElement("button")
        el.id = id
        el.type = "button"
        el.className = "ytp-button"
        el.title = label
        el.setAttribute("aria-label", label)
        el.innerHTML = trusted_html(image)
        if (parent === tools) {
          const caption = document.createElement("span")
          caption.textContent = label
          el.append(caption)
        }
        el.addEventListener("click", async event => {
          event.stopPropagation()
          if (!player.enabled) return
          try {
            await action()
            refresh()
          } catch (err) {
            console.error("[ytp-rotate]", err)
          }
        })
        parent.append(el)
        return el
      }

      const rotate = button(bar, "rotate-btn", i18n("rotate90"), assets.icons.rotate,
        () => player.rotate_transform.rotate())
      const fill = button(bar, "cover-screen-btn", i18n("cover_screen"), assets.icons.fullscreen,
        () => player.rotate_transform.toggle_cover_screen())
      const trigger = button(bar, "ytpr-tools-btn", i18n("tools"), "⋯", () => {
        if (tools.matches(":popover-open")) return closeTools()
        tools.showPopover({ source: trigger })
        positionTools()
        tools.firstElementChild.focus()
      })
      trigger.setAttribute("aria-controls", tools.id)
      trigger.setAttribute("aria-expanded", "false")
      bar.append(tools)
      const horizontal = button(tools, "ytpr-horizontal", i18n("flip_horizontal"), assets.icons.flip_horizontal,
        () => player.rotate_transform.toggle_horizontal())
      const vertical = button(tools, "ytpr-vertical", i18n("flip_vertical"), assets.icons.flip_vertical,
        () => player.rotate_transform.toggle_vertical())
      const pip = button(tools, "ytpr-pip", i18n("PIP"), assets.icons.pip, () =>
        document.pictureInPictureElement ? document.exitPictureInPicture() : player.$video.requestPictureInPicture())
      const reset = button(bar, "ytpr-reset", i18n("reset_zoom"), "1×", () => zoom.reset())

      function closeTools() {
        if (tools.matches(":popover-open")) {
          tools.hidePopover()
          trigger.focus()
        }
      }
      function positionTools() {
        const rect = trigger.getBoundingClientRect()
        tools.style.left = Math.max(0, Math.min(rect.left, innerWidth - tools.offsetWidth)) + "px"
        tools.style.top = Math.max(0, rect.top - tools.offsetHeight - 6) + "px"
      }
      tools.addEventListener("toggle", () => {
        trigger.setAttribute("aria-expanded", String(tools.matches(":popover-open")))
      })
      tools.addEventListener("keydown", event => {
        if (event.key === "Escape" && tools.matches(":popover-open")) {
          event.stopPropagation()
          event.preventDefault()
          closeTools()
        }
      })

      function refresh() {
        const state = player.rotate_transform.status
        bar.hidden = !player.enabled
        reset.hidden = zoom.factor === 1
        rotate.title = i18n("rotate90") + " (" + state.rotate * 90 + "°)"
        rotate.setAttribute("aria-label", rotate.title)
        fill.setAttribute("aria-pressed", String(state.cover_screen))
        horizontal.setAttribute("aria-pressed", String(state.horizontal))
        vertical.setAttribute("aria-pressed", String(state.vertical))
        pip.setAttribute("aria-pressed", String(document.pictureInPictureElement === player.$video))
        pip.disabled = !document.pictureInPictureEnabled || player.$video.disablePictureInPicture
        // Measure the native controls separately so collapsing the tools can't cause oscillation.
        const right = bar.closest(".ytp-right-controls")
        const left = root.querySelector(".ytp-left-controls")
        const leftWidth = left ? Array.from(left.children).reduce((width, el) => width + el.getBoundingClientRect().width, 0) : 0
        const nativeWidth = (right?.offsetWidth || bar.offsetWidth) - bar.offsetWidth + leftWidth
        const width = root.querySelector(".ytp-chrome-controls")?.clientWidth || root.clientWidth
        const compact = width - nativeWidth < 40 * (reset.hidden ? 5 : 6) + 48
        if (!compact || !player.enabled) closeTools()
        tools.toggleAttribute("popover", compact)
        trigger.hidden = !compact
        if (tools.matches(":popover-open")) positionTools()
      }

      player.ui.refreshToolbar = refresh
      const observer = new ResizeObserver(refresh)
      const pipEvents = ["enterpictureinpicture", "leavepictureinpicture"]
      player.ui.ensureToolbar = () => {
        const container = root.querySelector(".ytp-right-controls-left") || root.querySelector(".ytp-right-controls")
        if (!container || bar.parentElement === container) return
        const settings = container.querySelector(":scope > .ytp-settings-button")
        container.insertBefore(bar, settings || container.firstElementChild)
        observer.disconnect()
        observer.observe(root)
        const left = root.querySelector(".ytp-left-controls")
        const right = bar.closest(".ytp-right-controls")
        if (left) observer.observe(left)
        if (right) observer.observe(right)
        refresh()
      }
      player.ui.disposeToolbar = () => {
        observer.disconnect()
        for (const event of pipEvents) root.removeEventListener(event, refresh, true)
        bar.remove()
        style.remove()
      }
      for (const event of pipEvents) root.addEventListener(event, refresh, true)
      player.ui.ensureToolbar()
    }

    function mountPlayerUI(player) {
      zoom = new FullscreenZoom(player)

      const preferenceItems = {
        enabled: { label: "toggle_plugin", path: "M12 3v9 M7 5.8a8.5 8.5 0 1 0 10 0" },
        zoom: { label: "zoom", path: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Z M15 15l6 6 M7 10h6 M10 7v6" },
        pan: { label: "pan", path: "M3 12h18 M12 3v18 M6 9l-3 3 3 3 M18 9l3 3-3 3 M9 6l3-3 3 3 M9 18l3 3 3-3" },
        recommendations: { label: "recommendations", path: "M3 5h17 M3 11h9 M3 17h6 M17 10v10 M13 16l4 4 4-4" },
      }
      for (const [key, { label, path }] of Object.entries(preferenceItems)) {
        player.ui.add_menu({
          key: "menu_" + key,
          label: i18n(label),
          icon: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="${path}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>`,
          on_click: () => {
            if (!player.enabled && key !== "enabled") return
            savePreference(key, !prefs[key])
            if (key === "enabled") {
              if (prefs.enabled) player.enable()
              else player.disable()
            }
            if (key === "zoom" && !prefs.zoom) zoom.reset()
          },
          on_update: ({ $element }) => {
            $element.style.display = player.enabled || key === "enabled" ? "" : "none"
            $element.setAttribute("aria-checked", String(prefs[key]))
          },
        })
      }
      window.addEventListener("contextmenu", player.ui.open_menu, true)
      mountToolbar(player, zoom)
    }
  
    // The homepage preview can appear first and remain connected behind the watch page.
    function findPlayer() {
      const candidates = []
      for (const root of document.querySelectorAll(".html5-video-player")) {
        const video = root.querySelector(".html5-video-container video.html5-main-video")
        if (video) candidates.push({ root, video })
      }
      const visible = candidates.filter(({ root }) => root.getClientRects().length && !root.closest("[hidden]"))
      const players = visible.length ? visible : candidates
      if (location.pathname.startsWith("/shorts/")) {
        const shorts = players.find(({ root }) => root.closest("ytd-reel-video-renderer[is-active]"))
        if (shorts) return shorts
      }
      return players.find(({ root }) => root.id === "movie_player") || players[0]
    }

    let player = null
    function releasePlayer() {
      zoom?.reset()
      player?.unmount()
      zoom = null
      player = null
    }

    function syncPlayer() {
      const next = findPlayer()
      if (next && player?.ui.$player === next.root && player.$video === next.video) {
        player.ui.ensureToolbar()
        return
      }
      releasePlayer()
      if (!next) return
      try {
        player = new YtpPlayer(next.root, next.video)
        mountPlayerUI(player)
      } catch (error) {
        releasePlayer()
        console.error("[ytp-rotate] player setup failed", error)
      }
    }

    // Coalesce DOM bursts without extending a timeout each time the page changes.
    let pending = false
    function scheduleSync() {
      if (pending) return
      pending = true
      setTimeout(() => {
        pending = false
        syncPlayer()
      }, 0)
    }

    const playerParts = ".html5-video-player, .html5-video-container, video.html5-main-video, .ytp-right-controls, .ytp-right-controls-left, .ytpr-bar"
    function containsPlayerPart(node) {
      return node.nodeType === Node.ELEMENT_NODE && (node.matches(playerParts) || node.querySelector(playerParts))
    }
    const observer = new MutationObserver(records => {
      const changed = records.some(record => {
        if (record.attributeName === "class") return record.target.matches(playerParts)
        if (record.type === "attributes") return containsPlayerPart(record.target)
        return Array.from(record.addedNodes).some(containsPlayerPart) ||
          Array.from(record.removedNodes).some(containsPlayerPart)
      })
      if (changed) scheduleSync()
    })
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "is-active"],
    })
    document.addEventListener("yt-navigate-finish", scheduleSync)
    document.addEventListener("loadedmetadata", scheduleSync, true)
    document.addEventListener("playing", scheduleSync, true)
    window.addEventListener("pageshow", scheduleSync)
    window.addEventListener("popstate", scheduleSync)
    console.log(`[ytp-rotate] ${constants.version} (${constants.user_lang})`)
    syncPlayer()
  })()
