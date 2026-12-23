"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CircleAlert,
  CircleCheckBig,
  Clock,
  Download,
  LoaderCircle,
  Lock,
  RefreshCw,
  ShoppingBag,
} from "lucide-react"

import { PaymentStatusCard } from "@/components/payment/PaymentStatusCard"
import { Button } from "@/components/ui/button"
import { ApiError, apiFetch } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { clearCartItems } from "@/lib/cart"

type VerifyData = {
  orderId: string
  paymentStatus: string
  orderStatus: string
  stripePaymentStatus: string
}

type VerifyResponse = {
  data: VerifyData
}

type VerificationState =
  | { status: "verifying" }
  | { status: "paid"; data: VerifyData }
  | { status: "pending"; data: VerifyData }
  | { status: "failed"; data: VerifyData }
  | { status: "error"; message: string; canRetry: boolean }

const MAX_ATTEMPTS = 4
const RETRY_DELAY_MS = 2000

function formatStatus(value: string) {
  if (!value) return "—"
  return value.charAt(0).toUpperCase() + value.slice(1)
}

// Remove only the products that belong to the paid order from the buyer's cart.
async function clearOrderCart(orderId: string) {
  try {
    const result = await apiFetch<{
      data?: { items?: { productId?: string }[] }
    }>(`/orders/${encodeURIComponent(orderId)}`)
    const productIds = (result.data?.items ?? [])
      .map((item) => item.productId)
      .filter((id): id is string => typeof id === "string" && Boolean(id))

    if (productIds.length > 0) await clearCartItems(productIds)
  } catch (error) {
    console.error("Could not clear cart after payment:", error)
  }
}

function OrderDetails({ data }: { data: VerifyData }) {
  return (
    <dl className="mt-6 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background/60 text-left text-sm">
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <dt className="text-muted-foreground">Order ID</dt>
        <dd
          className="truncate font-mono text-xs font-medium text-foreground"
          title={data.orderId}
        >
          {data.orderId}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <dt className="text-muted-foreground">Payment status</dt>
        <dd className="font-medium text-foreground capitalize">
          {formatStatus(data.paymentStatus)}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-4 px-4 py-3">
        <dt className="text-muted-foreground">Order status</dt>
        <dd className="font-medium text-foreground capitalize">
          {formatStatus(data.orderStatus)}
        </dd>
      </div>
    </dl>
  )
}

export function PaymentSuccess() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")?.trim() ?? ""
  const orderId = searchParams.get("order_id")?.trim() ?? ""
  const hasRequiredParams = Boolean(sessionId && orderId)

  const { data: session, isPending: isSessionPending } = authClient.useSession()

  const [state, setState] = useState<VerificationState>({
    status: "verifying",
  })

  const startedRef = useRef(false)
  const autoStartedRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [])

  const verifyPayment = useCallback(async () => {
    if (startedRef.current) return
    startedRef.current = true
    setState({ status: "verifying" })

    try {
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        const response = await apiFetch<VerifyResponse>("/orders/verify", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        })

        const data = response?.data
        if (!data) {
          throw new Error("We received an invalid verification response.")
        }

        // The backend is the source of truth for payment status.
        if (data.paymentStatus === "paid") {
          if (mountedRef.current) setState({ status: "paid", data })
          void clearOrderCart(data.orderId)
          return
        }

        if (
          data.paymentStatus === "failed" ||
          data.paymentStatus === "cancelled"
        ) {
          if (mountedRef.current) setState({ status: "failed", data })
          return
        }

        // Still pending: wait briefly and ask the backend again.
        if (attempt < MAX_ATTEMPTS) {
          await new Promise<void>((resolve) => {
            timerRef.current = setTimeout(() => {
              timerRef.current = null
              resolve()
            }, RETRY_DELAY_MS)
          })

          if (!mountedRef.current) return
          continue
        }

        if (mountedRef.current) setState({ status: "pending", data })
        return
      }
    } catch (error: unknown) {
      const invalidSession =
        error instanceof ApiError &&
        (error.status === 400 || error.status === 404)

      const message = invalidSession
        ? "This payment session is invalid or does not match your account."
        : error instanceof ApiError
          ? error.message
          : error instanceof Error && error.message === "Please log in again"
            ? error.message
            : "We couldn't verify your payment right now. Please check your connection and try again."

      if (mountedRef.current) {
        setState({
          status: "error",
          message,
          canRetry: !invalidSession,
        })
      }
    } finally {
      startedRef.current = false
    }
  }, [sessionId])

  useEffect(() => {
    if (isSessionPending || !session || !hasRequiredParams) return
    if (autoStartedRef.current) return

    autoStartedRef.current = true
    void verifyPayment()
  }, [isSessionPending, session, hasRequiredParams, verifyPayment])

  if (!hasRequiredParams) {
    return (
      <PaymentStatusCard
        icon={CircleAlert}
        tone="danger"
        eyebrow="Invalid payment link"
        title="Payment details are missing"
        description="This payment link is incomplete. If you completed a payment, please check your purchases or contact support."
        actions={
          <>
            <Button
              render={<Link href="/dashboard/buyer/purchases" />}
              nativeButton={false}
            >
              <ShoppingBag data-icon="inline-start" aria-hidden="true" />
              My Purchases
            </Button>
            <Button
              variant="outline"
              render={<Link href="/explore" />}
              nativeButton={false}
            >
              Explore Products
            </Button>
          </>
        }
      />
    )
  }

  if (isSessionPending) {
    return (
      <PaymentStatusCard
        icon={LoaderCircle}
        iconClassName="animate-spin"
        eyebrow="Payment verification"
        title="Checking your session"
        description="Please wait while we prepare to verify your payment."
      />
    )
  }

  if (!session) {
    const callbackUrl = `/payment/success?${searchParams.toString()}`

    return (
      <PaymentStatusCard
        icon={Lock}
        tone="neutral"
        eyebrow="Payment verification"
        title="Sign in to verify your payment"
        description="Log in with the account you used at checkout so we can confirm this payment securely."
        actions={
          <>
            <Button
              render={
                <Link
                  href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
                />
              }
              nativeButton={false}
            >
              Login to verify
            </Button>
            <Button
              variant="outline"
              render={<Link href="/explore" />}
              nativeButton={false}
            >
              Explore Products
            </Button>
          </>
        }
      />
    )
  }

  if (state.status === "verifying") {
    return (
      <PaymentStatusCard
        icon={LoaderCircle}
        iconClassName="animate-spin"
        eyebrow="Payment verification"
        title="Verifying your payment"
        description="We're confirming your payment with Stripe and updating your order. Please don't close this page."
      />
    )
  }

  if (state.status === "paid") {
    return (
      <PaymentStatusCard
        icon={CircleCheckBig}
        tone="success"
        eyebrow="Payment confirmed"
        title="Thank you for your purchase"
        description="Your payment has been verified and your order is complete. Your products are ready to download."
        actions={
          <>
            <Button
              render={<Link href="/dashboard/buyer/purchases" />}
              nativeButton={false}
            >
              <ShoppingBag data-icon="inline-start" aria-hidden="true" />
              My Purchases
            </Button>
            <Button
              variant="outline"
              render={<Link href="/dashboard/buyer/downloads" />}
              nativeButton={false}
            >
              <Download data-icon="inline-start" aria-hidden="true" />
              Downloads
            </Button>
          </>
        }
      >
        <OrderDetails data={state.data} />
      </PaymentStatusCard>
    )
  }

  if (state.status === "pending") {
    return (
      <PaymentStatusCard
        icon={Clock}
        tone="warning"
        eyebrow="Payment pending"
        title="Payment is still processing"
        description="We haven't received final confirmation from Stripe yet. Your order is saved — check again in a moment."
        actions={
          <>
            <Button onClick={() => void verifyPayment()}>
              <RefreshCw data-icon="inline-start" aria-hidden="true" />
              Check again
            </Button>
            <Button
              variant="outline"
              render={<Link href="/dashboard/buyer/purchases" />}
              nativeButton={false}
            >
              My Purchases
            </Button>
          </>
        }
      >
        <OrderDetails data={state.data} />
      </PaymentStatusCard>
    )
  }

  if (state.status === "failed") {
    return (
      <PaymentStatusCard
        icon={CircleAlert}
        tone="danger"
        eyebrow="Payment not completed"
        title="We couldn't complete your payment"
        description="This payment was not successful, so your order was not confirmed and no products were unlocked."
        actions={
          <>
            <Button render={<Link href="/checkout" />} nativeButton={false}>
              Return to Cart
            </Button>
            <Button
              variant="outline"
              render={<Link href="/dashboard/buyer/purchases" />}
              nativeButton={false}
            >
              My Purchases
            </Button>
          </>
        }
      >
        <OrderDetails data={state.data} />
      </PaymentStatusCard>
    )
  }

  return (
    <PaymentStatusCard
      icon={CircleAlert}
      tone="danger"
      eyebrow="Verification failed"
      title="We couldn't verify your payment"
      description={state.message}
      actions={
        <>
          {state.canRetry ? (
            <Button onClick={() => void verifyPayment()}>
              <RefreshCw data-icon="inline-start" aria-hidden="true" />
              Try again
            </Button>
          ) : null}
          <Button
            variant={state.canRetry ? "outline" : "default"}
            render={<Link href="/dashboard/buyer/purchases" />}
            nativeButton={false}
          >
            My Purchases
          </Button>
          <Button
            variant="outline"
            render={<Link href="/explore" />}
            nativeButton={false}
          >
            Explore Products
          </Button>
        </>
      }
    />
  )
}
