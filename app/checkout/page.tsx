import ShopPaused from "./ShopPaused";

// The cart/Stripe checkout UI was removed while the shop is paused.
// It is in git history; rebuild it with server-side pricing when the shop reopens.
export default function CheckoutPage() {
  return <ShopPaused title="Checkout is paused" />;
}
