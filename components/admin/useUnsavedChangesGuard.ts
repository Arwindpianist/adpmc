"use client"

import { useCallback, useEffect, useRef, type RefObject } from "react"

const MESSAGE = "You have unsaved changes. Leave this page?"

type NavigateEventLike = Event & { navigationType: string }
type NavigationLike = EventTarget

/** Warn before leaving a dirty form through links, other forms, reload, or the back button. */
export function useUnsavedChangesGuard(dirty: boolean, formRef: RefObject<HTMLFormElement>) {
  const bypass = useRef(false)

  const setBypass = useCallback((value: boolean) => {
    bypass.current = value
  }, [])

  useEffect(() => {
    if (!dirty) return
    bypass.current = false

    const confirmLeave = () => {
      if (!window.confirm(MESSAGE)) return false
      bypass.current = true
      return true
    }

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (bypass.current) return
      event.preventDefault()
      event.returnValue = ""
    }

    const onClick = (event: MouseEvent) => {
      if (bypass.current || event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      if (!confirmLeave()) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    const onSubmit = (event: SubmitEvent) => {
      if (bypass.current || event.target === formRef.current) return
      if (!confirmLeave()) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    window.addEventListener("beforeunload", onBeforeUnload)
    window.addEventListener("click", onClick, true)
    window.addEventListener("submit", onSubmit, true)

    const navigation = (window as Window & { navigation?: NavigationLike }).navigation
    let cleanupHistory: () => void

    if (navigation) {
      const onNavigate = (event: Event) => {
        const navigateEvent = event as NavigateEventLike
        if (bypass.current || navigateEvent.navigationType !== "traverse" || !event.cancelable) return
        if (!confirmLeave()) event.preventDefault()
      }
      navigation.addEventListener("navigate", onNavigate)
      cleanupHistory = () => navigation.removeEventListener("navigate", onNavigate)
    } else {
      const href = window.location.href
      const state = window.history.state
      window.history.pushState(state, "", href)
      const onPopState = (event: PopStateEvent) => {
        if (bypass.current) return
        event.stopImmediatePropagation()
        if (confirmLeave()) window.history.back()
        else window.history.pushState(state, "", href)
      }
      window.addEventListener("popstate", onPopState, true)
      cleanupHistory = () => {
        window.removeEventListener("popstate", onPopState, true)
        if (!bypass.current && window.location.href === href) window.history.back()
      }
    }

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
      window.removeEventListener("click", onClick, true)
      window.removeEventListener("submit", onSubmit, true)
      cleanupHistory()
    }
  }, [dirty, formRef])

  return setBypass
}
