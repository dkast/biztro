"use client"

import * as React from "react"
import { useNode } from "@craftjs/core"
import { type RgbaColor } from "@uiw/react-color"
import { motion, useScroll, useTransform } from "motion/react"
import Image from "next/image"

import GradientBlur from "@/components/flare-ui/gradient-blur"
import { FacebookIcon } from "@/components/icons/facebook-icon"
import { InstagramIcon } from "@/components/icons/instagram-icon"
import { TiktokIcon } from "@/components/icons/tiktok-icon"
import { TwitterIcon } from "@/components/icons/twitter-icon"
import { WhatsappIcon } from "@/components/icons/whatsapp-icon"
import HeaderSettings from "@/components/menu-editor/blocks/header-settings"
import LocationData from "@/components/menu-editor/blocks/location-data"
import { PublicMenuActions } from "@/components/menu-editor/blocks/public-menu-actions"
import FontWrapper from "@/components/menu-editor/font-wrapper"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { getDefaultLocation } from "@/server/actions/location/queries"
import type { getCurrentOrganization } from "@/server/actions/user/queries"
import { cn, getInitials } from "@/lib/utils"

export type HeaderBlockProps = {
  organization: NonNullable<Awaited<ReturnType<typeof getCurrentOrganization>>>
  location?: Awaited<ReturnType<typeof getDefaultLocation>>
  fontFamily?: string
  accentColor?: RgbaColor
  backgroundColor?: RgbaColor
  showBanner?: boolean
  showLogo?: boolean
  showAddress?: boolean
  showSocialMedia?: boolean
}

export default function HeaderBlock({
  organization,
  location,
  fontFamily,
  accentColor,
  backgroundColor,
  showBanner,
  showLogo,
  showAddress,
  showSocialMedia
}: HeaderBlockProps) {
  const {
    connectors: { connect }
  } = useNode()
  const headerRef = React.useRef<HTMLElement | null>(null)
  const scrollContainerRef = React.useRef<HTMLElement | null>(null)
  const [hasContainerScrollRoot, setHasContainerScrollRoot] =
    React.useState(false)

  const { scrollY: viewportScrollY } = useScroll()
  const { scrollY: containerScrollY } = useScroll(
    hasContainerScrollRoot ? { container: scrollContainerRef } : {}
  )

  const scrollY = useTransform(() =>
    hasContainerScrollRoot ? containerScrollY.get() : viewportScrollY.get()
  )

  const expandedHeight = showAddress || showSocialMedia ? 286 : 238
  const collapsedHeight = 76
  // Header scrolls natively this far, then sticks showing only the collapsed bar.
  const collapseDistance = expandedHeight - collapsedHeight

  React.useEffect(() => {
    const headerNode = headerRef.current
    if (!headerNode) return

    const scrollRoot = getScrollRoot(headerNode)
    scrollContainerRef.current = isElementScrollRoot(scrollRoot)
      ? scrollRoot
      : null
    setHasContainerScrollRoot(scrollContainerRef.current !== null)
  }, [])

  React.useEffect(() => {
    const headerNode = headerRef.current
    if (!headerNode) return

    const ownerWindow = headerNode.ownerDocument.defaultView ?? window

    const publishHeaderOffset = () => {
      headerNode.ownerDocument.documentElement.style.setProperty(
        "--menu-header-offset",
        `${headerNode.offsetHeight - collapseDistance}px`
      )
    }

    publishHeaderOffset()

    const ResizeObserverClass = ownerWindow.ResizeObserver ?? ResizeObserver
    const resizeObserver = new ResizeObserverClass(publishHeaderOffset)
    resizeObserver.observe(headerNode, { box: "border-box" })

    return () => {
      resizeObserver.disconnect()
      headerNode.ownerDocument.documentElement.style.removeProperty(
        "--menu-header-offset"
      )
    }
  }, [collapseDistance])

  const textColor = rgbaToCss(accentColor, { r: 0, g: 0, b: 0, a: 1 })
  const background = rgbaToCss(backgroundColor, {
    r: 255,
    g: 255,
    b: 255,
    a: 1
  })
  const hasBanner = Boolean(showBanner && organization.banner)

  // Only opacity/transform are scroll-driven; geometry comes from native sticky.
  const progress = useTransform(scrollY, [0, collapseDistance], [0, 1])

  // Staggered crossfade avoids both layers sitting at ~50% opacity together.
  const expandedOpacity = useTransform(progress, [0, COLLAPSE_MID], [1, 0])
  const expandedScale = useTransform(progress, [0, COLLAPSE_MID], [1, 0.95])

  const collapsedOpacity = useTransform(progress, [COLLAPSE_MID, 1], [0, 1])
  const collapsedY = useTransform(progress, [COLLAPSE_MID, 1], [8, 0])

  const expandedPointerEvents = useTransform(progress, value =>
    value < COLLAPSE_MID ? "auto" : "none"
  )
  const collapsedPointerEvents = useTransform(progress, value =>
    value >= COLLAPSE_MID ? "auto" : "none"
  )

  const bannerOverlayOpacity = useTransform(progress, [0, 1], [0, 0.3])
  const colorGradientOpacity = useTransform(
    progress,
    [0, COLLAPSE_MID, 1],
    [1, 0.6, 0]
  )
  // Stops WebKit from compositing the backdrop-filter stack once invisible.
  const colorGradientVisibility = useTransform(colorGradientOpacity, value =>
    value <= 0 ? "hidden" : "visible"
  )

  return (
    <>
      {/*
        Fixed on purpose, not sticky. While the collapsed header scrolls nothing
        else updates, and iOS Safari drops the painted content of small sticky
        layers, leaving only their backdrop blur. Only the public page renders
        these actions, so they never need to follow a nested scroll container.
      */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-40 mx-auto
          max-w-(--breakpoint-md)"
      >
        <div
          className="flex justify-end px-3"
          style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.75rem)" }}
        >
          <div className="pointer-events-auto">
            <PublicMenuActions />
          </div>
        </div>
      </div>
      <header
        ref={ref => {
          headerRef.current = ref
          if (ref) {
            connect(ref)
          }
        }}
        className="sticky z-30 box-content overflow-visible
          pt-[env(safe-area-inset-top)]"
        style={{
          color: textColor,
          top: -collapseDistance,
          height: expandedHeight
        }}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <BannerImage
            banner={organization.banner}
            isBannerVisible={showBanner ?? false}
            className="h-full"
          />
          {hasBanner && (
            <>
              <motion.div
                className="absolute inset-x-0 bottom-0 h-2/3"
                style={{
                  opacity: colorGradientOpacity,
                  visibility: colorGradientVisibility
                }}
              >
                <GradientBlur className="inset-0" />
              </motion.div>
              {/*
              z-[15] puts this above GradientBlur (z-10) so the solid color at
              the bottom properly covers the blurred layers and prevents a hard
              visual seam at the header/content boundary.
            */}
              <motion.div
                className="absolute inset-0 z-15"
                style={{
                  opacity: colorGradientOpacity,
                  background: (() => {
                    const bg = backgroundColor ?? {
                      r: 255,
                      g: 255,
                      b: 255,
                      a: 1
                    }
                    const rgb = `${bg.r}, ${bg.g}, ${bg.b}`
                    return `linear-gradient(to bottom, rgba(${rgb}, 0) 0%, rgba(${rgb}, 0) 30%, rgba(${rgb}, 0.12) 45%, rgba(${rgb}, 0.4) 58%, rgba(${rgb}, 0.72) 72%, rgba(${rgb}, 0.92) 84%, rgba(${rgb}, 1) 93%)`
                  })()
                }}
              />
              <motion.div
                className="absolute inset-0 z-15"
                style={{
                  backgroundColor: background,
                  opacity: bannerOverlayOpacity
                }}
              />
            </>
          )}
          {!hasBanner && (
            // Covers the collapsed bar plus the status bar strip above it once stuck.
            <motion.div
              className="absolute inset-x-0 bottom-0"
              style={{
                height: `calc(${collapsedHeight}px + env(safe-area-inset-top))`,
                backgroundColor: background,
                opacity: collapsedOpacity
              }}
            />
          )}
        </div>

        <div className="relative z-20 h-full">
          {/* Expanded layout — fades out as user scrolls down */}
          <motion.div
            style={{
              opacity: expandedOpacity,
              scale: expandedScale,
              pointerEvents: expandedPointerEvents
            }}
            className="absolute inset-0 flex flex-col items-center
              justify-center px-4 text-center"
          >
            <Logo
              logo={organization.logo}
              orgName={organization.name}
              isLogoVisible={showLogo ?? false}
              className="size-24 rounded-full shadow-lg"
            />
            <div className="mt-2">
              <FontWrapper fontFamily={fontFamily}>
                <h1
                  className="text-xl leading-tight font-semibold text-balance
                    text-shadow-md"
                >
                  {organization.name}
                </h1>
              </FontWrapper>
            </div>
            {showAddress && (
              <LocationData
                isBusinessInfoVisible={showAddress}
                isOpenHoursVisible={showAddress}
                location={location}
                className="mt-1 items-center"
              />
            )}
            {showSocialMedia && (
              <div className="mt-1">
                <SocialMedia location={location} isVisible={showSocialMedia} />
              </div>
            )}
          </motion.div>

          {/* Collapsed layout — fades in as user scrolls down */}
          <motion.div
            style={{
              height: collapsedHeight,
              opacity: collapsedOpacity,
              y: collapsedY,
              pointerEvents: collapsedPointerEvents
            }}
            className={cn(
              "absolute inset-x-0 bottom-0 flex items-center px-4 py-2",
              showLogo ? "justify-start gap-3" : "justify-center"
            )}
          >
            <Logo
              logo={organization.logo}
              orgName={organization.name}
              isLogoVisible={showLogo ?? false}
              className="size-14 rounded-full shadow-lg"
            />
            <FontWrapper fontFamily={fontFamily}>
              <h2
                className="truncate text-lg leading-tight font-semibold
                  text-shadow-md"
              >
                {organization.name}
              </h2>
            </FontWrapper>
          </motion.div>
        </div>
      </header>
    </>
  )
}

const COLLAPSE_MID = 0.5

type ScrollRoot = Window | HTMLElement

function getScrollRoot(node: HTMLElement): ScrollRoot {
  let current: HTMLElement | null = node.parentElement
  const ownerWindow = node.ownerDocument.defaultView ?? window

  while (current) {
    if (current.dataset.menuScrollRoot === "true") {
      return current
    }

    const styles = ownerWindow.getComputedStyle(current)
    const overflowY = styles.overflowY

    if (
      /(auto|scroll|overlay)/.test(overflowY) &&
      current.scrollHeight > current.clientHeight
    ) {
      return current
    }

    current = current.parentElement
  }

  return ownerWindow
}

function _getScrollTop(root: ScrollRoot, ownerDocument: Document) {
  if (isElementScrollRoot(root)) {
    return root.scrollTop
  }

  return root.scrollY || ownerDocument.documentElement.scrollTop || 0
}

function isElementScrollRoot(root: ScrollRoot): root is HTMLElement {
  return "scrollTop" in root
}

function rgbaToCss(color: RgbaColor | undefined, fallback: RgbaColor) {
  const value = color ?? fallback
  return `rgba(${value.r}, ${value.g}, ${value.b}, ${value.a ?? 1})`
}

function BannerImage({
  banner,
  className,
  isBannerVisible
}: {
  banner: string | null | undefined
  className?: string
  isBannerVisible: boolean
}) {
  return (
    banner &&
    isBannerVisible && (
      <div className={cn("relative", className)}>
        <Image
          alt="Banner"
          className="object-cover"
          src={banner}
          fill
          sizes="100vw"
          unoptimized
        />
      </div>
    )
  )
}

function Logo({
  logo,
  orgName,
  isLogoVisible,
  className
}: {
  logo: string | null | undefined
  orgName: string
  isLogoVisible: boolean
  className?: string
}) {
  return (
    isLogoVisible && (
      <Avatar className={cn("size-16 rounded-xl shadow-sm", className)}>
        <AvatarImage src={logo ?? undefined} className="rounded-xl" />
        <AvatarFallback className="text-xl">
          {getInitials(orgName)}
        </AvatarFallback>
      </Avatar>
    )
  )
}

function SocialMedia({
  location,
  isVisible,
  className,
  iconClassName
}: {
  location: Awaited<ReturnType<typeof getDefaultLocation>> | undefined
  isVisible: boolean | undefined
  className?: string
  iconClassName?: string
}) {
  if (!isVisible || !location) return null

  return (
    <div
      className={cn(
        "flex flex-row items-center justify-center gap-4 p-2",
        className
      )}
    >
      {location?.facebook && (
        <a
          href={`https://facebook.com/${location.facebook}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
        >
          <FacebookIcon className={cn("size-8", iconClassName)} />
        </a>
      )}
      {location?.instagram && (
        <a
          href={`https://instagram.com/${location.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
        >
          <InstagramIcon className={cn("size-8", iconClassName)} />
        </a>
      )}
      {location?.twitter && (
        <a
          href={`https://twitter.com/${location.twitter}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="X"
        >
          <TwitterIcon className={cn("size-8", iconClassName)} />
        </a>
      )}
      {location?.tiktok && (
        <a
          href={`https://tiktok.com/${location.tiktok}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TikTok"
        >
          <TiktokIcon className={cn("size-8", iconClassName)} />
        </a>
      )}
      {location?.whatsapp && (
        <a
          href={`https://wa.me/${location.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
        >
          <WhatsappIcon className={cn("size-8", iconClassName)} />
        </a>
      )}
    </div>
  )
}

HeaderBlock.craft = {
  displayName: "Cabecera",
  props: {
    fontFamily: "Inter",
    color: { r: 38, g: 50, b: 56, a: 1 },
    accentColor: { r: 38, g: 50, b: 56, a: 1 },
    backgroundColor: { r: 255, g: 255, b: 255, a: 1 },
    showBanner: true,
    showLogo: true,
    showAddress: true,
    showSocialMedia: true
  },
  custom: {
    iconKey: "header"
  },
  related: {
    settings: HeaderSettings
  },
  rules: {
    canDrag: () => false
  }
}
