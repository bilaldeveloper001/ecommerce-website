import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import CartPage from "./pages/Cart";
import DemoPay from "./pages/DemoPay";
import Home from "./pages/Home";
import InfoPage from "./pages/Info";
import NotFound from "./pages/NotFound";
import OrderSuccess from "./pages/OrderSuccess";
import ProductPage from "./pages/Product";
import { ShopPage } from "./pages/Shop";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop/:category" element={<ShopPage mode="category" />} />
        <Route path="search" element={<ShopPage mode="search" />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout/demo" element={<DemoPay />} />
        <Route path="order/success" element={<OrderSuccess />} />
        <Route path="info/:page" element={<InfoPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
