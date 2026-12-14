import ShopPaused from "../ShopPaused";

// No orders are taken online while the shop is paused, so there is nothing to confirm.
export default function CheckoutSuccessPage() {
  return <ShopPaused title="No online orders right now" />;
}
