import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart } from "@/components/cart/CartProvider";
import { getCartItemKey, type CartEntry } from "@/lib/cart";
import { clearCheckoutPaymentSession } from "@/lib/checkoutPaymentSession";
import { useToast } from "@/hooks/use-toast";
export function useCartEdit(itemType: CartEntry["itemType"], productId: string) {
  const [params] = useSearchParams(); const navigate = useNavigate(); const { entries, replaceItem } = useCart(); const { toast } = useToast();
  const key = params.get("editItem") || "";
  const original = entries.find(entry => getCartItemKey(entry.itemType, entry.productId, entry.locationId) === key && entry.itemType === itemType && entry.productId === productId);
  const destination = params.get("returnTo") === "checkout" ? "/checkout" : "/cart";
  return {
    isEditing: !!key, original, label: destination === "/cart" ? "Save and return to cart" : "Save and return to checkout",
    save: (changes: Omit<CartEntry, "itemType" | "productId">) => {
      if (!original || !replaceItem(key, { ...original, ...changes })) { toast({ title: "Unable to update this item", description: "This selection may already be in your cart. Return to the cart and edit that item.", variant: "destructive" }); return; }
      clearCheckoutPaymentSession(); navigate(destination);
    },
  };
}
