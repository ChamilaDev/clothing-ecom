import { createBrowserRouter } from 'react-router'
import { RootLayout } from '@/components/layout'
import { FEATURES } from '@/config/features'
import {
  CartPage,
  CheckoutPage,
  CollectionsPage,
  HomePage,
  NotFoundPage,
  OrderSuccessPage,
  ProductPage,
  ShopPage,
  StyleguidePage,
  StylistPage,
  TryOnPage,
  WishlistPage,
} from '@/pages'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop/:category', element: <ShopPage /> },
      { path: 'product/:slug', element: <ProductPage /> },
      ...(FEATURES.aiTryOn ? [{ path: 'try-on', element: <TryOnPage /> }] : []),
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'order/success', element: <OrderSuccessPage /> },
      ...(FEATURES.stylist ? [{ path: 'stylist', element: <StylistPage /> }] : []),
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'collections', element: <CollectionsPage /> },
      { path: 'styleguide', element: <StyleguidePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
