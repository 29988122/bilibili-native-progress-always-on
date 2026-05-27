// ==UserScript==
// @name         Bilibili 全螢幕原生進度條常顯
// @namespace    https://github.com/29988122/bilibili-native-progress-always-on
// @version      0.2.3
// @description  僅在 Bilibili 全螢幕或網頁全螢幕且控制列隱藏時，顯示原生底部進度條；若影片已有高能進度條則停用。
// @author       jellycat-codex
// @match        https://www.bilibili.com/video/*
// @match        https://www.bilibili.com/bangumi/play/*
// @match        https://www.bilibili.com/list/*
// @run-at       document-start
// @grant        none
// @license      MIT
// @homepageURL  https://github.com/29988122/bilibili-native-progress-always-on
// @supportURL   https://github.com/29988122/bilibili-native-progress-always-on/issues
// ==/UserScript==

;(function () {
  "use strict"

  const ROOT_CLASS = "bnap-enabled"
  const STYLE_ID = "bnap-style"
  let scheduled = false
  let lastUrl = location.href
  let started = false

  const css = `
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-control-wrap,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-control-entity {
  display: block !important;
  opacity: 1 !important;
  visibility: visible !important;
}

html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"]:not([data-ctrl-hidden="true"]) .bpx-player-shadow-progress-area,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"]:not([data-ctrl-hidden="true"]) .squirtle-progress-bar,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"]:not([data-ctrl-hidden="true"]) .bilibili-player-video-progress-shadow,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"]:not([data-ctrl-hidden="true"]) .bilibili-player-video-bottom-area {
  opacity: 0 !important;
  visibility: hidden !important;
}

html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .squirtle-progress-bar,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bilibili-player-video-progress-shadow,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bilibili-player-video-bottom-area {
  display: block !important;
  opacity: 1 !important;
  visibility: visible !important;
  pointer-events: none !important;
  transition: none !important;
}

html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .squirtle-progress-bar,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bilibili-player-video-progress-shadow .bui-track-video-progress {
  height: 4px !important;
  min-height: 4px !important;
}

html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area {
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  z-index: 80 !important;
}

html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-wrap,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-schedule,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-schedule-wrap,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-schedule-current,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-schedule-buffer,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-played,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bpx-player-shadow-progress-area .bpx-player-progress-buffer,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .squirtle-progress-bar *,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bilibili-player-video-progress-shadow .bui-track-video-progress,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bilibili-player-video-progress-shadow .bui-bar,
html.${ROOT_CLASS} .bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"] .bilibili-player-video-progress-shadow .bui-bar-normal {
  display: block !important;
  opacity: 1 !important;
  visibility: visible !important;
}
`

  function ensureStyle() {
    const root = document.documentElement
    if (!root) return false

    let style = document.getElementById(STYLE_ID)
    if (!style) {
      style = document.createElement("style")
      style.id = STYLE_ID
      style.textContent = css
    }

    const parent = document.head || root
    if (style.parentNode !== parent) parent.appendChild(style)
    else parent.appendChild(style)
    return true
  }

  function getFullscreenElement() {
    return (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      null
    )
  }

  function playerIsFullscreen(container) {
    const fullscreenElement = getFullscreenElement()
    return Boolean(
      container.dataset.screen === "full" ||
        container.dataset.screen === "web" ||
        container.classList.contains("bpx-player-fullscreen") ||
        container.closest(".bpx-player-fullscreen") ||
        (fullscreenElement &&
          (fullscreenElement === container ||
            fullscreenElement.contains(container) ||
            container.contains(fullscreenElement)))
    )
  }

  function hasNativeHighEnergyProgress(container) {
    const target = container || document

    return Boolean(
      target.querySelector(
        [
          ".bpx-player-pbp svg path",
          ".bpx-player-pbp #bpx-player-pbp-curve-path path",
          '.bpx-player-pbp [id*="pbp"][id*="curve"] path',
          "#bilibili_pbp svg path",
          "#bilibili_pbp_canvas",
          "#pbp-curve-path path",
        ].join(",")
      )
    )
  }

  function clearForcedEntity(entity) {
    if (entity.dataset.bnapShadowForced !== "true") return

    entity.removeAttribute("data-shadow-show")
    delete entity.dataset.bnapShadowForced
    entity.style.removeProperty("display")
    entity.style.removeProperty("opacity")
    entity.style.removeProperty("visibility")
  }

  function clearForcedBar(bar) {
    if (bar.dataset.bnapBarForced !== "true") return

    delete bar.dataset.bnapBarForced
    bar.style.removeProperty("display")
    bar.style.removeProperty("opacity")
    bar.style.removeProperty("visibility")
  }

  function disableForcedProgress() {
    const root = document.documentElement

    if (root) root.classList.remove(ROOT_CLASS)

    document.querySelectorAll(".bpx-player-container").forEach((container) => {
      delete container.dataset.bnapFullscreen
      container.querySelectorAll(".bpx-player-control-entity").forEach(clearForcedEntity)
    })

    document.querySelectorAll(".bilibili-player-area").forEach((area) => {
      if (area.dataset.bnapProgressShadowForced === "true") {
        area.classList.remove("progress-shadow-show")
        delete area.dataset.bnapProgressShadowForced
      }
    })

    document
      .querySelectorAll(
        [
          ".bpx-player-shadow-progress-area",
          ".squirtle-progress-bar",
          ".bilibili-player-video-progress-shadow",
          ".bilibili-player-video-bottom-area",
        ].join(",")
      )
      .forEach(clearForcedBar)
  }

  function forceNativeShadowProgress() {
    const root = document.documentElement
    if (!root) return

    if (hasNativeHighEnergyProgress()) {
      disableForcedProgress()
      return
    }

    root.classList.add(ROOT_CLASS)
    ensureStyle()

    document.querySelectorAll(".bpx-player-container").forEach((container) => {
      const fullscreen = playerIsFullscreen(container)
      const controlsHidden = container.dataset.ctrlHidden === "true"

      container.dataset.bnapFullscreen = fullscreen
        ? "true"
        : "false"

      container.querySelectorAll(".bpx-player-control-entity").forEach((entity) => {
        if (fullscreen && controlsHidden) {
          entity.setAttribute("data-shadow-show", "true")
          entity.dataset.bnapShadowForced = "true"
          entity.style.setProperty("display", "block", "important")
          entity.style.setProperty("opacity", "1", "important")
          entity.style.setProperty("visibility", "visible", "important")
        } else {
          clearForcedEntity(entity)
        }
      })
    })

    document.querySelectorAll(".bilibili-player-area").forEach((area) => {
      const container = area.querySelector(".bpx-player-container")
      if (
        container &&
        container.dataset.bnapFullscreen === "true" &&
        container.dataset.ctrlHidden === "true"
      ) {
        area.classList.add("progress-shadow-show")
        area.dataset.bnapProgressShadowForced = "true"
      } else if (area.dataset.bnapProgressShadowForced === "true") {
        area.classList.remove("progress-shadow-show")
        delete area.dataset.bnapProgressShadowForced
      }
    })

    document
      .querySelectorAll(
        [
          ".bpx-player-shadow-progress-area",
          ".squirtle-progress-bar",
          ".bilibili-player-video-progress-shadow",
          ".bilibili-player-video-bottom-area",
        ].join(",")
      )
      .forEach((bar) => {
        const activeContainer = bar.closest(
          '.bpx-player-container[data-bnap-fullscreen="true"][data-ctrl-hidden="true"]'
        )

        if (activeContainer) {
          bar.dataset.bnapBarForced = "true"
          bar.style.setProperty("display", "block", "important")
          bar.style.setProperty("opacity", "1", "important")
          bar.style.setProperty("visibility", "visible", "important")
        } else {
          clearForcedBar(bar)
        }
      })
  }

  function scheduleForce() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      forceNativeShadowProgress()
    })
  }

  function start() {
    if (started) return
    if (!document.documentElement) {
      requestAnimationFrame(start)
      return
    }

    started = true
    forceNativeShadowProgress()

    new MutationObserver(scheduleForce).observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: [
        "class",
        "style",
        "data-screen",
        "data-ctrl-hidden",
        "data-shadow-show",
      ],
    })

    document.addEventListener("fullscreenchange", scheduleForce, true)
    document.addEventListener("webkitfullscreenchange", scheduleForce, true)
    document.addEventListener("mozfullscreenchange", scheduleForce, true)
    document.addEventListener("MSFullscreenChange", scheduleForce, true)
    window.addEventListener("resize", scheduleForce, true)

    setInterval(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href
        scheduleForce()
        setTimeout(scheduleForce, 500)
        setTimeout(scheduleForce, 1500)
      } else {
        forceNativeShadowProgress()
      }
    }, 1000)
  }

  start()
})()
