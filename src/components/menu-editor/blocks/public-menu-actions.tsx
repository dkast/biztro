"use client"

import * as React from "react"
import Fuse, { type IFuseOptions } from "fuse.js"
import { Globe, Search } from "lucide-react"
import Image from "next/image"

import {
  ItemDetail,
  type DetailItem
} from "@/components/menu-editor/blocks/item-detail"
import { usePublicMenu } from "@/components/menu-editor/public-menu-context"
import { useTranslation } from "@/components/menu-editor/translation-provider"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle
} from "@/components/ui/drawer"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from "@/components/ui/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from "@/components/ui/input-group"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle
} from "@/components/ui/item"
import { LanguageFlag } from "@/components/ui/language-flag"
import {
  floatingControlClassName,
  MorphMenu,
  MorphMenuContent,
  MorphMenuRadioGroup,
  MorphMenuRadioItem,
  MorphMenuTrigger
} from "@/components/ui/morph-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatPrice, resolveCurrency } from "@/lib/currency"
import type { PublicMenuSearchItem } from "@/lib/menu-search"
import { getUILabels } from "@/lib/ui-labels"

const fuseOptions = {
  ignoreLocation: true,
  includeScore: true,
  keys: [
    {
      name: "name",
      weight: 0.55
    },
    {
      name: "description",
      weight: 0.2
    },
    {
      name: "categoryName",
      weight: 0.25
    }
  ],
  minMatchCharLength: 2,
  threshold: 0.35
} satisfies IFuseOptions<PublicMenuSearchItem>

export function PublicMenuActions() {
  const publicMenu = usePublicMenu()
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [selectedItem, setSelectedItem] = React.useState<DetailItem | null>(
    null
  )
  const deferredQuery = React.useDeferredValue(query.trim())
  const translation = useTranslation()
  const t = translation?.t ?? getUILabels(null)
  const availableLocales = translation?.availableLocales ?? []

  const translatedItems = React.useMemo(() => {
    const items = publicMenu?.items ?? []

    return items.map(item => {
      const itemTranslation = translation?.getItemTranslation(item.id)

      return {
        ...item,
        name: itemTranslation?.name ?? item.name,
        description:
          itemTranslation?.description !== undefined
            ? itemTranslation.description
            : item.description,
        variants: item.variants.map(variant => ({
          ...variant,
          name:
            translation?.getVariantTranslation(variant.id)?.name ?? variant.name
        }))
      }
    })
  }, [publicMenu?.items, translation])

  const fuse = React.useMemo(
    () => new Fuse(translatedItems, fuseOptions),
    [translatedItems]
  )
  const results = React.useMemo(
    () =>
      deferredQuery
        ? fuse.search(deferredQuery).map(result => result.item)
        : [],
    [fuse, deferredQuery]
  )

  if (!publicMenu) {
    return null
  }

  function handleSearchOpen() {
    setIsSearchOpen(true)
  }

  function handleResultSelect(item: DetailItem) {
    setSelectedItem(item)
  }

  return (
    <>
      <div className="flex items-center gap-2">
        {translation && availableLocales.length > 0 && (
          <MorphMenu>
            <MorphMenuTrigger aria-label="Cambiar idioma">
              {translation.locale ? (
                <LanguageFlag locale={translation.locale} className="size-4" />
              ) : (
                <Globe />
              )}
            </MorphMenuTrigger>
            <MorphMenuContent aria-label="Idioma">
              <MorphMenuRadioGroup
                value={translation.locale ?? ""}
                onValueChange={locale =>
                  translation.setLocale(String(locale) || null)
                }
              >
                <MorphMenuRadioItem value="" closeOnSelect>
                  Español (original)
                </MorphMenuRadioItem>
                {availableLocales.map(locale => (
                  <MorphMenuRadioItem
                    key={locale.code}
                    value={locale.code}
                    closeOnSelect
                  >
                    {locale.label}
                  </MorphMenuRadioItem>
                ))}
              </MorphMenuRadioGroup>
            </MorphMenuContent>
          </MorphMenu>
        )}

        <button
          type="button"
          className={floatingControlClassName}
          onClick={handleSearchOpen}
        >
          <Search />
          <span className="sr-only">{t("search")}</span>
        </button>
      </div>

      <Drawer
        open={isSearchOpen}
        onOpenChange={open => {
          setIsSearchOpen(open)
          if (!open) {
            setQuery("")
            setSelectedItem(null)
          }
        }}
      >
        <DrawerContent className="flex h-[92dvh] flex-col">
          <DrawerHeader className="pb-8">
            <DrawerTitle>{t("search_products")}</DrawerTitle>
            <DrawerDescription>{t("search_description")}</DrawerDescription>
          </DrawerHeader>

          <div className="flex min-h-0 flex-1 flex-col gap-4 pb-4">
            <div className="px-4">
              <InputGroup>
                <InputGroupAddon>
                  <Search />
                </InputGroupAddon>
                <InputGroupInput
                  name="search"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Tacos, picante, vegetariano..."
                  inputMode="search"
                  enterKeyHint="search"
                />
              </InputGroup>
            </div>

            <ScrollArea className="min-h-0 flex-1">
              {!deferredQuery ? null : results.length ? (
                <ItemGroup className="gap-0.5">
                  {results.map(item => (
                    <SearchResultRow
                      key={item.id}
                      item={item}
                      onSelect={() => handleResultSelect(item)}
                    />
                  ))}
                </ItemGroup>
              ) : (
                <Empty className="border-0 px-6 py-12">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <Search />
                    </EmptyMedia>
                    <EmptyTitle>{t("no_results")}</EmptyTitle>
                    <EmptyDescription>
                      {t("no_results_description")}
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              )}
            </ScrollArea>
          </div>

          {selectedItem && (
            <ItemDetail
              item={selectedItem}
              isOpen={!!selectedItem}
              onClose={() => setSelectedItem(null)}
              nested
            />
          )}
        </DrawerContent>
      </Drawer>
    </>
  )
}

function SearchResultRow({
  item,
  onSelect
}: {
  item: PublicMenuSearchItem
  onSelect: () => void
}) {
  const firstVariant = item.variants[0]
  const pricePreview = firstVariant
    ? formatPrice(
        firstVariant.price,
        resolveCurrency(item.currency ?? undefined)
      )
    : null
  const translation = useTranslation()
  const t = translation?.t ?? getUILabels(null)

  return (
    <Item
      role="button"
      tabIndex={0}
      size="sm"
      className="cursor-pointer"
      onClick={onSelect}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onSelect()
        }
      }}
    >
      <ItemMedia
        variant="image"
        className="size-12 rounded-lg inset-ring inset-ring-black/10
          dark:inset-ring-white/10"
      >
        <Image
          src={item.image ?? "/bg/leaf.svg"}
          alt={item.name}
          width={48}
          height={48}
          className="size-full object-cover"
          unoptimized
        />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>{item.name}</ItemTitle>
        {item.description && (
          <ItemDescription className="line-clamp-1">
            {item.description}
          </ItemDescription>
        )}
        {pricePreview && (
          <p className="text-muted-foreground text-xs">
            {item.variants.length > 1
              ? `${t("from")} ${pricePreview}`
              : pricePreview}
          </p>
        )}
      </ItemContent>
    </Item>
  )
}
