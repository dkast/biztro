"use client"

import {
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from "react"
import toast from "react-hot-toast"
import { bind, play, setEnabled, setTheme } from "cuelume"
import { Ring } from "loading-dev"
import {
  ChefHat,
  ChevronDown,
  ChevronUp,
  Search,
  ShoppingBag,
  SquarePen,
  Trash2,
  Volume2,
  VolumeX
} from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useAction } from "next-safe-action/hooks"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { TextMorph } from "torph/react"

import { useProGuard } from "@/components/dashboard/upgrade-dialog"
import { SaleCheckoutDialog } from "@/components/sales/sale-checkout-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from "@/components/ui/input-group"
import {
  NumberInput,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputInput
} from "@/components/ui/number-input"
import { Separator } from "@/components/ui/separator"
import { Swap, SwapOff, SwapOn } from "@/components/ui/swap"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { submitOrder } from "@/server/actions/orders/mutations"
import { useIsMobile } from "@/hooks/use-mobile"
import useScrollDirection from "@/hooks/use-scroll-direction"
import { formatPrice } from "@/lib/currency"
import { formatOrderNumber } from "@/lib/orders"
import type { CustomerOption } from "@/lib/types/customers"
import type { PaymentTiming } from "@/lib/types/order"
import {
  orderLabelMaxLength,
  orderNotesMaxLength
} from "@/lib/types/order-context"
import type { PaymentMethod } from "@/lib/types/payments"
import {
  salesOrderTypeOptions,
  type SaleCartItemInput,
  type SalesCatalogData,
  type SalesCatalogProduct,
  type SalesOrderType
} from "@/lib/types/sales"
import { cn } from "@/lib/utils"

function roundMoney(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

const productPlaceholderColors = [
  "bg-amber-500 dark:bg-amber-400 text-amber-100",
  "bg-blue-500 dark:bg-blue-400 text-blue-100",
  "bg-cyan-500 dark:bg-cyan-400 text-cyan-100",
  "bg-emerald-500 dark:bg-emerald-400 text-emerald-100",
  "bg-fuchsia-500 dark:bg-fuchsia-400 text-fuchsia-100",
  "bg-gray-500 dark:bg-gray-400 text-gray-100",
  "bg-green-500 dark:bg-green-400 text-green-100",
  "bg-indigo-500 dark:bg-indigo-400 text-indigo-100",
  "bg-lime-500 dark:bg-lime-400 text-lime-100",
  "bg-orange-500 dark:bg-orange-400 text-orange-100",
  "bg-pink-500 dark:bg-pink-400 text-pink-100",
  "bg-purple-500 dark:bg-purple-400 text-purple-100",
  "bg-red-500 dark:bg-red-400 text-red-100",
  "bg-rose-500 dark:bg-rose-400 text-rose-100",
  "bg-sky-500 dark:bg-sky-400 text-sky-100",
  "bg-teal-500 dark:bg-teal-400 text-teal-100",
  "bg-violet-500 dark:bg-violet-400 text-violet-100",
  "bg-yellow-500 dark:bg-yellow-400 text-yellow-100"
]

function getProductPlaceholderColor(name: string) {
  const hash = name.split("").reduce((accumulator, char) => {
    return accumulator + char.charCodeAt(0)
  }, 0)

  return productPlaceholderColors[hash % productPlaceholderColors.length]
}

const productAbbreviationStopWords = new Set([
  "a",
  "al",
  "con",
  "de",
  "del",
  "e",
  "el",
  "en",
  "la",
  "las",
  "los",
  "o",
  "u",
  "y"
])

function getProductAbbreviation(name: string) {
  const words = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter(word => !productAbbreviationStopWords.has(word.toLowerCase()))

  const fallbackWords = name.trim().split(/\s+/).filter(Boolean)

  if (words.length === 0) return "?"

  if (words.length === 1) {
    return (words[0] ?? fallbackWords[0] ?? "?").slice(0, 2).toUpperCase()
  }

  return words
    .slice(0, 2)
    .map(word => word[0])
    .join("")
    .toUpperCase()
}

type CartLine = SaleCartItemInput & {
  key: string
  productName: string
  variantName: string | null
  unitPrice: number
  lineTotal: number
  image: string | null
  currency: "MXN" | "USD"
  notes: string
}

const soundMutedStorageKey = "biztro:sounds-muted"

export function QuickSaleScreen({
  catalog,
  isPro,
  customers,
  acceptedMethods,
  creditEnabled,
  paymentTiming
}: {
  catalog: SalesCatalogData
  isPro: boolean
  customers: CustomerOption[]
  acceptedMethods: PaymentMethod[]
  creditEnabled: boolean
  paymentTiming: PaymentTiming
}) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const deferredSearch = useDeferredValue(search)
  const isMobile = useIsMobile()
  const scrollDirection = useScrollDirection(8, true)
  const shouldReduceMotion = useReducedMotion()
  const [isMobileSearchVisible, setIsMobileSearchVisible] = useState(false)
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [orderType, setOrderType] = useState<SalesOrderType>("DINE_IN")
  const [cart, setCart] = useState<CartLine[]>([])
  const [cartScrollSignal, setCartScrollSignal] = useState(0)
  const [selectedProduct, setSelectedProduct] =
    useState<SalesCatalogProduct | null>(null)
  const [isSoundMuted, setIsSoundMuted] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [orderLabel, setOrderLabel] = useState("")
  const [orderNotes, setOrderNotes] = useState("")
  const [checkoutRequestId, setCheckoutRequestId] = useState("")
  const requestAttemptRef = useRef<{
    signature: string
    requestId: string
  } | null>(null)
  const isPayOnDelivery = paymentTiming === "PAY_ON_DELIVERY"

  useEffect(() => {
    const isMuted = window.localStorage.getItem(soundMutedStorageKey) === "true"

    setIsSoundMuted(isMuted)
    setEnabled(!isMuted)
    setTheme("default")
    bind()
  }, [])

  useEffect(() => {
    if (scrollDirection === "up") {
      setIsMobileSearchVisible(true)
    } else if (
      scrollDirection === "down" &&
      !isSearchFocused &&
      search.length === 0
    ) {
      setIsMobileSearchVisible(false)
    }
  }, [isSearchFocused, scrollDirection, search.length])

  const handleSoundMuteChange = (isMuted: boolean) => {
    setIsSoundMuted(isMuted)
    setEnabled(!isMuted)
    window.localStorage.setItem(soundMutedStorageKey, String(isMuted))
  }

  const { guard: guardSaleCompletion, dialog: upgradeDialog } = useProGuard(
    isPro,
    {
      title: "Actualiza a Pro",
      description:
        "El registro de ventas está disponible solo en el plan Pro. Actualiza para completar ventas desde el dashboard."
    }
  )

  const currency = cart[0]?.currency ?? catalog.products[0]?.currency ?? "MXN"

  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "Todos" },
      ...catalog.categories.map(category => ({
        value: category.id,
        label: category.name
      })),
      ...(catalog.uncategorizedCount > 0
        ? [{ value: "uncategorized", label: "Sin categoría" }]
        : [])
    ],
    [catalog.categories, catalog.uncategorizedCount]
  )

  const filteredProducts = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase()

    return catalog.products.filter(product => {
      const matchesCategory =
        selectedCategory === "all"
          ? true
          : selectedCategory === "uncategorized"
            ? product.categoryId === null
            : product.categoryId === selectedCategory

      const matchesSearch =
        query.length === 0
          ? true
          : [
              product.name,
              product.description ?? "",
              product.categoryName ?? ""
            ].some(value => value.toLowerCase().includes(query))

      return matchesCategory && matchesSearch
    })
  }, [catalog.products, deferredSearch, selectedCategory])

  const subtotal = useMemo(
    () => roundMoney(cart.reduce((sum, item) => sum + item.lineTotal, 0)),
    [cart]
  )

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  )

  const cartProductIds = useMemo(
    () => new Set(cart.map(item => item.menuItemId)),
    [cart]
  )

  const addProduct = (product: SalesCatalogProduct, variantId?: string) => {
    const selectedVariant = variantId
      ? product.variants.find(variant => variant.id === variantId)
      : product.variants[0]

    if (!selectedVariant) {
      play("error")
      toast.error("Selecciona una variante")
      return
    }

    const key = `${product.id}:${selectedVariant.id}`
    const lineTotal = Number(
      (selectedVariant.price + Number.EPSILON).toFixed(2)
    )

    setCart(current => {
      const existing = current.find(item => item.key === key)
      if (existing) {
        return current.map(item =>
          item.key === key
            ? {
                ...item,
                quantity: item.quantity + 1,
                lineTotal: Number(
                  ((item.quantity + 1) * item.unitPrice).toFixed(2)
                )
              }
            : item
        )
      }

      return [
        ...current,
        {
          key,
          menuItemId: product.id,
          variantId: selectedVariant.id,
          quantity: 1,
          productName: product.name,
          variantName: selectedVariant.name,
          unitPrice: selectedVariant.price,
          lineTotal,
          image: product.image,
          currency: product.currency,
          notes: ""
        }
      ]
    })

    setCartScrollSignal(signal => signal + 1)
  }

  const handleProductSelect = (product: SalesCatalogProduct) => {
    if (product.variantCount === 0) {
      play("error")
      toast.error("Este producto no tiene variantes disponibles")
      return
    }

    if (product.variantCount === 1) {
      addProduct(product)
      return
    }

    setSelectedProduct(product)
  }

  const updateQuantity = (key: string, nextQuantity: number) => {
    setCart(current =>
      current
        .map(item =>
          item.key === key
            ? {
                ...item,
                quantity: nextQuantity,
                lineTotal: Number((nextQuantity * item.unitPrice).toFixed(2))
              }
            : item
        )
        .filter(item => item.quantity > 0)
    )
  }

  const updateItemNotes = (key: string, value: string) => {
    setCart(current =>
      current.map(item =>
        item.key === key
          ? { ...item, notes: value.slice(0, orderNotesMaxLength) }
          : item
      )
    )
  }

  const cartItems = cart.map(item => ({
    menuItemId: item.menuItemId,
    variantId: item.variantId,
    quantity: item.quantity,
    ...(item.notes.trim() ? { notes: item.notes.trim() } : {})
  }))
  const trimmedLabel = orderLabel.trim() || undefined
  const trimmedNotes = orderNotes.trim() || undefined

  // Reuse the request id while the order content is unchanged so retries after
  // a lost response cannot create duplicate tickets or sales.
  const getRequestId = () => {
    const signature = JSON.stringify([
      cartItems,
      orderType,
      trimmedLabel,
      trimmedNotes
    ])

    if (requestAttemptRef.current?.signature !== signature) {
      requestAttemptRef.current = {
        signature,
        requestId: crypto.randomUUID()
      }
    }

    return requestAttemptRef.current.requestId
  }

  const resetOrderForm = () => {
    requestAttemptRef.current = null
    setCart([])
    setSearch("")
    setSelectedCategory("all")
    setOrderType("DINE_IN")
    setOrderLabel("")
    setOrderNotes("")
    setSelectedProduct(null)
  }

  const handleCheckoutCompleted = () => {
    play("success")
    resetOrderForm()
    router.refresh()
  }

  const sendOrder = useAction(submitOrder, {
    onSuccess: ({ data }) => {
      if (data && "failure" in data) {
        play("error")
        toast.error(data.failure.reason ?? "No se pudo enviar la orden")
      } else if (data && "success" in data) {
        toast.success(
          `Orden ${formatOrderNumber(data.success.number)} enviada a cocina`
        )
        handleCheckoutCompleted()
      }

      sendOrder.reset()
    },
    onError: () => {
      play("error")
      toast.error("No se pudo enviar la orden. Revisa tu conexión.")
      sendOrder.reset()
    }
  })

  const handleCheckout = () => {
    if (cart.length === 0) {
      play("error")
      toast.error("Agrega al menos un producto")
      return
    }

    if (isPayOnDelivery) {
      if (sendOrder.isPending) return

      sendOrder.execute({
        requestId: getRequestId(),
        orderType,
        items: cartItems,
        label: trimmedLabel,
        notes: trimmedNotes
      })
      return
    }

    setCheckoutRequestId(getRequestId())
    setIsCheckoutOpen(true)
  }

  const submitLabel = isPayOnDelivery
    ? sendOrder.isPending
      ? "Enviando..."
      : "Enviar a cocina"
    : "Completar venta"
  const SubmitIcon = isPayOnDelivery ? ChefHat : ShoppingBag

  const clearCart = () => {
    setCart([])
    setOrderLabel("")
    setOrderNotes("")
    setSelectedProduct(null)
  }

  const isSearchVisible =
    isMobileSearchVisible || isSearchFocused || search.length > 0
  const shouldShowSearch = !isMobile || isSearchVisible

  return (
    <>
      <div
        className="grid gap-6 pb-24 md:pb-0
          lg:grid-cols-[minmax(0,1.25fr)_minmax(260px,420px)]"
      >
        <section
          className="min-w-0 space-y-4 [overflow-anchor:none] lg:flex
            lg:max-h-[calc(100svh-7rem)] lg:flex-col lg:gap-4 lg:space-y-0"
        >
          <div
            className="bg-background before:bg-background sticky top-20 z-40
              -mx-1 flex flex-col gap-4 px-1 pb-1 before:pointer-events-none
              before:absolute before:inset-x-0 before:-top-4 before:h-4 sm:pb-0"
          >
            <div
              className="grid gap-0 md:grid-cols-[minmax(0,1fr)_auto] md:gap-4"
            >
              <motion.div
                initial={false}
                animate={{
                  height: shouldShowSearch ? "auto" : 0,
                  marginBottom: isMobile && shouldShowSearch ? 16 : 0,
                  opacity: shouldShowSearch ? 1 : 0,
                  y: shouldShowSearch ? 0 : -8
                }}
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : {
                        height: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
                        marginBottom: {
                          duration: 0.22,
                          ease: [0.16, 1, 0.3, 1]
                        },
                        opacity: { duration: 0.14, ease: "easeOut" },
                        y: { duration: 0.18, ease: "easeOut" }
                      }
                }
                aria-hidden={!shouldShowSearch}
                inert={!shouldShowSearch ? true : undefined}
                className="overflow-hidden"
              >
                <InputGroup className="h-11">
                  <InputGroupInput
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    placeholder="Buscar producto"
                    inputMode="search"
                    enterKeyHint="search"
                    className="h-11 text-base"
                  />
                  <InputGroupAddon>
                    <Search aria-hidden className="text-muted-foreground" />
                  </InputGroupAddon>
                </InputGroup>
              </motion.div>
              <div
                className="flex items-center justify-between gap-3
                  md:justify-end"
              >
                <Badge variant="green">
                  <TextMorph>{filteredProducts.length} productos</TextMorph>
                </Badge>
                <Badge variant="blue">
                  <TextMorph>{cart.length} líneas</TextMorph>
                </Badge>
              </div>
            </div>

            <CategoryFilter
              options={categoryOptions}
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            />
          </div>

          <div
            key={`${selectedCategory}:${deferredSearch}`}
            className="no-scrollbar scroll-fade scroll-fade-6 lg:min-h-0
              lg:flex-1 lg:overflow-y-auto"
          >
            <ProductGrid
              products={filteredProducts}
              cartProductIds={cartProductIds}
              onSelect={handleProductSelect}
            />
          </div>
        </section>

        <aside className="hidden h-fit md:block lg:sticky lg:top-24">
          <Card
            className="flex max-h-[calc(100vh-7rem)] flex-col overflow-hidden"
          >
            <CardHeader
              className="flex flex-row items-center justify-between gap-4 pb-4"
            >
              <CardTitle className="mb-0 leading-loose">Venta actual</CardTitle>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearCart}
                  disabled={cart.length === 0}
                  data-cuelume-tap
                  data-cuelume-emphasis="subtle"
                >
                  <Trash2 data-icon="inline-start" />
                  Limpiar
                </Button>
                <Swap
                  asChild
                  swapped={isSoundMuted}
                  onSwappedChange={handleSoundMuteChange}
                  animation="scale"
                >
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={
                      isSoundMuted ? "Activar sonidos" : "Silenciar sonidos"
                    }
                    title={
                      isSoundMuted ? "Activar sonidos" : "Silenciar sonidos"
                    }
                  >
                    <SwapOn>
                      <VolumeX />
                    </SwapOn>
                    <SwapOff>
                      <Volume2 />
                    </SwapOff>
                  </Button>
                </Swap>
              </div>
            </CardHeader>
            <CardContent className="flex min-h-0 flex-1 flex-col gap-4 p-4 pt-0">
              <OrderTypeSelector
                value={orderType}
                onValueChange={setOrderType}
              />
              <OrderContextFields
                idPrefix="desktop"
                label={orderLabel}
                notes={orderNotes}
                onLabelChange={setOrderLabel}
                onNotesChange={setOrderNotes}
              />
              <Separator />
              <SaleCart
                cart={cart}
                currency={currency}
                scrollToBottomSignal={cartScrollSignal}
                onQuantityChange={updateQuantity}
                onItemNotesChange={updateItemNotes}
              />
              <Separator />
              <SaleSummary
                subtotal={subtotal}
                total={subtotal}
                currency={currency}
                itemCount={totalItems}
              />
              <Button
                className="h-12 text-base font-semibold"
                disabled={cart.length === 0 || sendOrder.isPending}
                onClick={() => guardSaleCompletion(handleCheckout)}
                data-cuelume-tap
                // data-cuelume-release
              >
                {isPayOnDelivery && sendOrder.isPending ? (
                  <Ring size={16} />
                ) : (
                  <SubmitIcon
                    data-icon="inline-start"
                    className={cn(sendOrder.isPending && "animate-spin")}
                  />
                )}
                <TextMorph>{submitLabel}</TextMorph>
              </Button>
            </CardContent>
          </Card>
        </aside>
      </div>

      <MobileSaleCart
        cart={cart}
        currency={currency}
        subtotal={subtotal}
        totalItems={totalItems}
        orderType={orderType}
        orderLabel={orderLabel}
        orderNotes={orderNotes}
        submitLabel={submitLabel}
        isSubmitting={sendOrder.isPending}
        isPayOnDelivery={isPayOnDelivery}
        scrollToBottomSignal={cartScrollSignal}
        isSoundMuted={isSoundMuted}
        onOrderTypeChange={setOrderType}
        onOrderLabelChange={setOrderLabel}
        onOrderNotesChange={setOrderNotes}
        onQuantityChange={updateQuantity}
        onItemNotesChange={updateItemNotes}
        onClear={clearCart}
        onSoundMuteChange={handleSoundMuteChange}
        onCheckout={() => guardSaleCompletion(handleCheckout)}
      />

      <Drawer
        open={Boolean(selectedProduct)}
        onOpenChange={open => {
          if (!open) setSelectedProduct(null)
        }}
      >
        <DrawerContent
          className="mx-auto max-h-[82dvh] max-w-2xl overflow-hidden p-0"
        >
          <DrawerHeader className="shrink-0 border-b px-5 pt-2 pb-4 text-left">
            <DrawerTitle className="text-2xl">
              {selectedProduct?.name}
            </DrawerTitle>
            <DrawerDescription>
              Elige una variante para agregarla a la venta
            </DrawerDescription>
          </DrawerHeader>

          {selectedProduct && (
            <div
              className="scroll-fade scroll-fade-6 flex min-h-0 flex-1 flex-col
                gap-4 overflow-y-auto px-5 pt-4
                pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            >
              <div
                className="bg-muted/40 text-muted-foreground flex items-center
                  justify-between rounded-2xl p-4"
              >
                <div className="min-w-0">
                  <p className="text-foreground truncate font-medium">
                    {selectedProduct.name}
                  </p>
                  <p className="text-sm">
                    {selectedProduct.categoryName ?? "Sin categoría"}
                  </p>
                </div>
                <Badge variant="outline">
                  {selectedProduct.variantCount} opciones
                </Badge>
              </div>

              <div className="grid gap-3">
                {selectedProduct.variants.map(variant => (
                  <Button
                    key={variant.id}
                    variant="outline"
                    className="h-auto justify-between rounded-2xl px-4 py-4
                      text-left"
                    onClick={() => {
                      addProduct(selectedProduct, variant.id)
                      setSelectedProduct(null)
                    }}
                    data-cuelume-press
                    // data-cuelume-release
                  >
                    <span className="flex min-w-0 flex-col items-start gap-1">
                      <span className="truncate font-medium">
                        {variant.name}
                      </span>
                      {variant.description ? (
                        <span className="text-muted-foreground truncate text-sm">
                          {variant.description}
                        </span>
                      ) : (
                        <span className="text-muted-foreground text-sm">
                          Agregar variante
                        </span>
                      )}
                    </span>
                    <span className="text-base font-semibold">
                      {formatPrice(variant.price, selectedProduct.currency)}
                    </span>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      <SaleCheckoutDialog
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        target={{
          kind: "sale",
          orderType,
          items: cartItems,
          label: trimmedLabel,
          notes: trimmedNotes,
          requestId: checkoutRequestId
        }}
        total={subtotal}
        currency={currency}
        customers={customers}
        acceptedMethods={acceptedMethods}
        creditEnabled={creditEnabled}
        onCompleted={handleCheckoutCompleted}
      />

      {upgradeDialog}
    </>
  )
}

function CategoryFilter({
  options,
  value,
  onValueChange
}: {
  options: Array<{ value: string; label: string }>
  value: string
  onValueChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground text-sm font-medium">Categorías</p>
      <ToggleGroup
        value={[value]}
        onValueChange={([next]) => {
          if (next) onValueChange(next)
        }}
        className="flex w-full flex-wrap justify-start gap-2"
        variant="outline"
        size="sm"
      >
        {options.map(option => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            data-cuelume-toggle
            className="data-pressed:bg-primary
              data-pressed:text-primary-foreground
              dark:data-pressed:bg-primary/40 data-pressed:border-primary
              rounded-full px-4"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

function ProductGrid({
  products,
  cartProductIds,
  onSelect
}: {
  products: SalesCatalogProduct[]
  cartProductIds: Set<string>
  onSelect: (product: SalesCatalogProduct) => void
}) {
  if (products.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <Empty className="min-h-120">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Search />
              </EmptyMedia>
              <EmptyTitle>No hay productos</EmptyTitle>
              <EmptyDescription>
                Ajusta el filtro o la búsqueda para encontrar productos
                disponibles.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          isInCart={cartProductIds.has(product.id)}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}

function ProductCard({
  product,
  isInCart,
  onSelect
}: {
  product: SalesCatalogProduct
  isInCart: boolean
  onSelect: (product: SalesCatalogProduct) => void
}) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(product)}
      data-cuelume-select
      data-cuelume-emphasis="subtle"
      className={cn(
        "group block w-full cursor-pointer text-left focus-visible:outline-none"
      )}
    >
      <Card
        className={cn(
          "h-full overflow-hidden text-left transition-colors",
          isInCart
            ? "inset-ring-primary/60 bg-primary/15 shadow-sm"
            : "hover:inset-ring-foreground/20 hover:bg-accent/40"
        )}
      >
        <div
          className="bg-muted relative aspect-video overflow-hidden
            sm:aspect-3/2"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1280px) 25vw, 220px"
              className="object-cover"
            />
          ) : (
            <div
              className={cn(
                "flex h-full w-full items-center justify-center",
                getProductPlaceholderColor(product.name)
              )}
            >
              <span className="text-lg font-semibold tracking-[0.2em]">
                {getProductAbbreviation(product.name)}
              </span>
            </div>
          )}
          {product.variantCount > 1 && (
            <div className="absolute top-2 right-2">
              <Badge
                variant="outline"
                className="bg-black/10 text-white inset-ring-white/40
                  backdrop-blur-md text-shadow-xs"
              >
                {product.variantCount} opciones
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="flex flex-col gap-1 p-2.5">
          <p className="line-clamp-2 text-sm leading-snug font-semibold">
            {product.name}
          </p>
          <p
            className="text-foreground hidden text-sm font-medium tabular-nums
              sm:block"
          >
            {product.priceLabel}
          </p>
        </CardContent>
      </Card>
    </motion.button>
  )
}

function OrderTypeSelector({
  value,
  onValueChange
}: {
  value: SalesOrderType
  onValueChange: (value: SalesOrderType) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="shrink-0 text-sm font-medium">Tipo de orden</p>
      <ToggleGroup
        value={[value]}
        onValueChange={([next]) => {
          if (next) onValueChange(next as SalesOrderType)
        }}
        className="flex gap-1.5"
        variant="outline"
        size="sm"
      >
        {salesOrderTypeOptions.map(option => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            data-cuelume-toggle
            className="h-8 rounded-lg px-3 text-xs"
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

function OrderContextFields({
  idPrefix,
  label,
  notes,
  onLabelChange,
  onNotesChange
}: {
  idPrefix: string
  label: string
  notes: string
  onLabelChange: (value: string) => void
  onNotesChange: (value: string) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const summary = [label.trim(), notes.trim()].filter(Boolean).join(" · ")

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger
        className="group hover:bg-accent/40 focus-visible:border-ring
          focus-visible:ring-ring/50 flex min-h-10 w-full items-center
          justify-between gap-3 rounded-lg border px-3 text-left text-sm
          transition-colors outline-none focus-visible:ring-3"
      >
        <span className="shrink-0 font-medium">Mesa y notas</span>
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "truncate",
              summary ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {summary || "Opcional"}
          </span>
          <ChevronDown
            aria-hidden
            className="text-muted-foreground size-4 shrink-0
              transition-transform group-data-[state=open]:rotate-180
              motion-reduce:transition-none"
          />
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent
        className="data-[state=open]:animate-in data-[state=open]:fade-in-0
          data-[state=open]:slide-in-from-top-1 data-[state=open]:duration-150
          motion-reduce:animate-none"
      >
        <div className="grid gap-3 pt-3">
          <Field className="gap-1.5">
            <FieldLabel htmlFor={`${idPrefix}-order-label`}>
              Mesa o nombre
            </FieldLabel>
            <Input
              id={`${idPrefix}-order-label`}
              value={label}
              maxLength={orderLabelMaxLength}
              placeholder="Mesa 4, Ana…"
              autoComplete="off"
              enterKeyHint="done"
              autoFocus
              onChange={event => onLabelChange(event.target.value)}
            />
            <p className="text-muted-foreground text-xs">
              Identifica la orden; no vincula un cliente registrado.
            </p>
          </Field>
          <Field className="gap-1.5">
            <FieldLabel htmlFor={`${idPrefix}-order-notes`}>
              Notas para cocina
            </FieldLabel>
            <Textarea
              id={`${idPrefix}-order-notes`}
              value={notes}
              rows={2}
              maxLength={orderNotesMaxLength}
              placeholder="Sin cebolla, salsa aparte…"
              className="min-h-16 resize-none"
              onChange={event => onNotesChange(event.target.value)}
            />
          </Field>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}

function MobileSaleCart({
  cart,
  currency,
  subtotal,
  totalItems,
  orderType,
  orderLabel,
  orderNotes,
  submitLabel,
  isSubmitting,
  isPayOnDelivery,
  scrollToBottomSignal,
  isSoundMuted,
  onOrderTypeChange,
  onOrderLabelChange,
  onOrderNotesChange,
  onQuantityChange,
  onItemNotesChange,
  onClear,
  onSoundMuteChange,
  onCheckout
}: {
  cart: CartLine[]
  currency: "MXN" | "USD"
  subtotal: number
  totalItems: number
  orderType: SalesOrderType
  orderLabel: string
  orderNotes: string
  submitLabel: string
  isSubmitting: boolean
  isPayOnDelivery: boolean
  scrollToBottomSignal: number
  isSoundMuted: boolean
  onOrderTypeChange: (value: SalesOrderType) => void
  onOrderLabelChange: (value: string) => void
  onOrderNotesChange: (value: string) => void
  onQuantityChange: (key: string, nextQuantity: number) => void
  onItemNotesChange: (key: string, value: string) => void
  onClear: () => void
  onSoundMuteChange: (isMuted: boolean) => void
  onCheckout: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const hasItems = cart.length > 0

  const handleCheckout = () => {
    setIsOpen(false)
    onCheckout()
  }

  return (
    <>
      <div
        className="bg-foreground text-background fixed inset-x-3
          bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex
          h-17 max-w-md items-center gap-2 rounded-2xl p-2 pl-4 shadow-lg
          md:hidden"
      >
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center justify-between gap-3
            self-stretch text-left"
          onClick={() => setIsOpen(true)}
          aria-label="Ver detalle de la venta"
          aria-expanded={isOpen}
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">
              {hasItems
                ? `${totalItems} ${totalItems === 1 ? "producto" : "productos"}`
                : "Venta vacía"}
            </span>
            <span className="block truncate text-xs opacity-70">
              {hasItems ? "Toca para revisar" : "Agrega productos para cobrar"}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            <span className="text-base font-semibold tabular-nums">
              <TextMorph>{formatPrice(subtotal, currency)}</TextMorph>
            </span>
            <ChevronUp className="size-4 opacity-70" aria-hidden />
          </span>
        </button>
        <Button
          type="button"
          size="icon"
          className="size-13 shrink-0 rounded-full"
          disabled={!hasItems || isSubmitting}
          onClick={handleCheckout}
          aria-label={submitLabel}
          data-cuelume-press
        >
          {isSubmitting ? (
            <Ring size={20} />
          ) : isPayOnDelivery ? (
            <ChefHat className="size-5" />
          ) : (
            <ShoppingBag className="size-5" />
          )}
        </Button>
      </div>

      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerContent
          className="h-[min(88dvh,46rem)] overflow-hidden p-0 md:hidden"
        >
          <DrawerHeader
            className="flex shrink-0 flex-row items-center justify-between gap-4
              border-b px-4 py-3 text-left"
          >
            <div className="min-w-0">
              <DrawerTitle>Venta actual</DrawerTitle>
              <DrawerDescription className="mt-1 truncate">
                {hasItems
                  ? `${totalItems} ${totalItems === 1 ? "producto" : "productos"} · ${formatPrice(subtotal, currency)}`
                  : "Agrega productos para comenzar"}
              </DrawerDescription>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-11"
                onClick={onClear}
                disabled={!hasItems}
                aria-label="Limpiar venta"
                data-cuelume-tap
                data-cuelume-emphasis="subtle"
              >
                <Trash2 />
              </Button>
              <Swap
                asChild
                swapped={isSoundMuted}
                onSwappedChange={onSoundMuteChange}
                animation="scale"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-11"
                  aria-label={
                    isSoundMuted ? "Activar sonidos" : "Silenciar sonidos"
                  }
                >
                  <SwapOn>
                    <VolumeX />
                  </SwapOn>
                  <SwapOff>
                    <Volume2 />
                  </SwapOff>
                </Button>
              </Swap>
            </div>
          </DrawerHeader>

          <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 py-3">
            <OrderTypeSelector
              value={orderType}
              onValueChange={onOrderTypeChange}
            />
            <OrderContextFields
              idPrefix="mobile"
              label={orderLabel}
              notes={orderNotes}
              onLabelChange={onOrderLabelChange}
              onNotesChange={onOrderNotesChange}
            />
            <Separator />
            <SaleCart
              cart={cart}
              currency={currency}
              scrollToBottomSignal={scrollToBottomSignal}
              onQuantityChange={onQuantityChange}
              onItemNotesChange={onItemNotesChange}
              showRemoveButtons
            />
          </div>

          <DrawerFooter
            className="bg-background shrink-0 gap-3 border-t pt-3
              pb-[max(1rem,env(safe-area-inset-bottom))]"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground text-sm">Total</span>
              <span className="text-2xl font-semibold tabular-nums">
                <TextMorph>{formatPrice(subtotal, currency)}</TextMorph>
              </span>
            </div>
            <Button
              className="h-12 text-base font-semibold"
              disabled={!hasItems || isSubmitting}
              onClick={handleCheckout}
              data-cuelume-press
            >
              {isSubmitting ? (
                <Ring size={16} />
              ) : isPayOnDelivery ? (
                <ChefHat data-icon="inline-start" />
              ) : (
                <ShoppingBag data-icon="inline-start" />
              )}
              <TextMorph>{submitLabel}</TextMorph>
            </Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  )
}

function SaleCart({
  cart,
  currency,
  scrollToBottomSignal,
  onQuantityChange,
  onItemNotesChange,
  showRemoveButtons = false
}: {
  cart: CartLine[]
  currency: "MXN" | "USD"
  scrollToBottomSignal: number
  onQuantityChange: (key: string, nextQuantity: number) => void
  onItemNotesChange: (key: string, value: string) => void
  showRemoveButtons?: boolean
}) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const scrollResetTimeoutRef = useRef<number | null>(null)
  const [openNoteKeys, setOpenNoteKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  )

  const closeNote = (key: string) =>
    setOpenNoteKeys(current => {
      const next = new Set(current)
      next.delete(key)
      return next
    })

  const toggleNote = (key: string) =>
    setOpenNoteKeys(current => {
      const next = new Set(current)
      if (!next.delete(key)) next.add(key)
      return next
    })

  useLayoutEffect(() => {
    const scrollContainer = scrollContainerRef.current
    if (!scrollContainer) return

    if (scrollContainer.scrollHeight <= scrollContainer.clientHeight) return

    const scrollToBottom = () => {
      scrollContainer.scrollTop = scrollContainer.scrollHeight
    }

    scrollToBottom()

    if (scrollResetTimeoutRef.current !== null) {
      window.clearTimeout(scrollResetTimeoutRef.current)
    }

    scrollResetTimeoutRef.current = window.setTimeout(scrollToBottom, 220)

    return () => {
      if (scrollResetTimeoutRef.current === null) return

      window.clearTimeout(scrollResetTimeoutRef.current)
      scrollResetTimeoutRef.current = null
    }
  }, [scrollToBottomSignal])

  if (cart.length === 0) {
    return (
      <motion.div
        key="empty-cart"
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{
          height: { duration: 0.2 },
          opacity: { duration: 0.12 }
        }}
        className="min-h-64 overflow-hidden"
      >
        <Empty className="min-h-64 rounded-2xl border p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ShoppingBag />
            </EmptyMedia>
            <EmptyTitle>Sin productos</EmptyTitle>
            <EmptyDescription>
              Toca un producto para agregarlo a la venta.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </motion.div>
    )
  }

  return (
    <div
      ref={scrollContainerRef}
      className="scroll-fade scroll-fade-6 flex min-h-0 flex-1 flex-col gap-2
        overflow-auto pr-1"
    >
      <AnimatePresence initial={false}>
        {cart.map(item => (
          <motion.div
            key={item.key}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.18 },
              opacity: { duration: 0.12 }
            }}
            className="shrink-0 overflow-hidden"
          >
            <div className="bg-background rounded-lg border p-3">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <p className="truncate text-sm font-medium">
                  {item.productName}
                </p>
                <div className="flex min-w-0 shrink-0 items-start gap-1">
                  {item.variantName && (
                    <p
                      className="text-muted-foreground truncate text-xs
                        leading-loose"
                    >
                      {item.variantName}
                    </p>
                  )}
                  {showRemoveButtons && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="-mt-2 -mr-2 size-11 shrink-0"
                      onClick={() => onQuantityChange(item.key, 0)}
                      aria-label={`Eliminar ${item.productName}`}
                      data-cuelume-press
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </div>

              <div className="mt-2 flex items-center justify-between gap-3">
                <NumberInput
                  size="md"
                  value={String(item.quantity)}
                  min={0}
                  step={1}
                  inputMode="numeric"
                  onValueChange={details => {
                    const nextQuantity = details.valueAsNumber

                    if (!Number.isFinite(nextQuantity)) return

                    onQuantityChange(item.key, nextQuantity)
                  }}
                  className="w-40 shrink-0"
                >
                  <NumberInputGroup>
                    <NumberInputDecrement
                      aria-label={`Disminuir ${item.productName}`}
                      data-cuelume-press
                      // data-cuelume-release
                    />
                    <NumberInputInput
                      aria-label={`Cantidad de ${item.productName}`}
                    />
                    <NumberInputIncrement
                      aria-label={`Aumentar ${item.productName}`}
                      data-cuelume-press
                      // data-cuelume-release
                    />
                  </NumberInputGroup>
                </NumberInput>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={item.notes.trim() ? "secondary" : "ghost"}
                    size="icon-sm"
                    aria-label={`${item.notes.trim() ? "Editar nota" : "Agregar nota"} de ${item.productName}`}
                    aria-expanded={openNoteKeys.has(item.key)}
                    title={item.notes.trim() ? "Editar nota" : "Agregar nota"}
                    // Keeps the textarea focused so its blur doesn't race the toggle
                    onMouseDown={event => event.preventDefault()}
                    onClick={() => toggleNote(item.key)}
                  >
                    <SquarePen />
                  </Button>
                  <p className="text-sm font-semibold tabular-nums">
                    {formatPrice(item.lineTotal, currency)}
                  </p>
                </div>
              </div>
              <ItemNoteField
                productName={item.productName}
                variantName={item.variantName}
                value={item.notes}
                isOpen={openNoteKeys.has(item.key)}
                onChange={value => onItemNotesChange(item.key, value)}
                onOpen={() => toggleNote(item.key)}
                onClose={() => closeNote(item.key)}
              />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

const noteEase = [0.23, 1, 0.32, 1] as const

// The editor and the preview share one grid cell so they crossfade in place
// while their heights tween; only height, margin and opacity animate.
function ItemNoteField({
  productName,
  variantName,
  value,
  isOpen,
  onChange,
  onOpen,
  onClose
}: {
  productName: string
  variantName?: string | null
  value: string
  isOpen: boolean
  onChange: (value: string) => void
  onOpen: () => void
  onClose: () => void
}) {
  const shouldReduceMotion = useReducedMotion()
  const trimmedValue = value.trim()
  const mode = isOpen ? "editor" : trimmedValue ? "preview" : null

  // py-1 gives the focus ring room inside the clipping wrapper; the margins
  // cancel that padding at the bottom and keep an 8px gap at the top.
  const motionProps = {
    initial: { height: 0, opacity: 0, marginTop: 0, marginBottom: 0 },
    animate: { height: "auto", opacity: 1, marginTop: 4, marginBottom: -4 },
    exit: { height: 0, opacity: 0, marginTop: 0, marginBottom: 0 },
    transition: {
      duration: shouldReduceMotion ? 0 : 0.2,
      ease: noteEase,
      opacity: { duration: 0.15, ease: "easeOut" as const }
    },
    className: "col-start-1 row-start-1 -mx-1 overflow-hidden px-1"
  }

  return (
    <div className="grid">
      <AnimatePresence initial={false}>
        {mode === "editor" && (
          <motion.div key="editor" {...motionProps}>
            <div className="py-1">
              <Textarea
                autoFocus
                aria-label={`Nota para ${productName}${variantName ? ` ${variantName}` : ""}`}
                placeholder="Sin cebolla, bien cocido…"
                value={value}
                maxLength={orderNotesMaxLength}
                rows={1}
                className="min-h-9 resize-none text-sm"
                onChange={event => onChange(event.target.value)}
                onBlur={onClose}
              />
            </div>
          </motion.div>
        )}
        {mode === "preview" && (
          <motion.div key="preview" {...motionProps}>
            <div className="py-1">
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground
                  focus-visible:ring-ring/50 block w-full truncate rounded-sm
                  text-left text-xs outline-none focus-visible:ring-3"
                onClick={onOpen}
              >
                <span className="sr-only">Nota: </span>
                {trimmedValue}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function SaleSummary({
  subtotal,
  total,
  currency,
  itemCount
}: {
  subtotal: number
  total: number
  currency: "MXN" | "USD"
  itemCount: number
}) {
  return (
    <div className="bg-muted/40 rounded-2xl p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Subtotal</span>
        <span>{formatPrice(subtotal, currency)}</span>
      </div>
      <div className="mt-2 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Productos</span>
        <span>{itemCount}</span>
      </div>
      <Separator className="my-4" />
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-sm">Total</p>
        </div>
        <p className="text-3xl font-semibold">
          <TextMorph>{formatPrice(total, currency)}</TextMorph>
        </p>
      </div>
    </div>
  )
}
