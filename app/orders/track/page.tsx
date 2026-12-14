import ShopPaused from "@/app/checkout/ShopPaused";

// Order tracking read a browser-only store; it returns with the shop and a real database.
export default function TrackOrderPage() {
  return <ShopPaused title="Order tracking is paused" />;
}
