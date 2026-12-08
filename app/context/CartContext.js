"use client";
import { createContext, useContext, useEffect, useReducer, useState } from "react";
const CartContext = createContext();
const initialCart = [];

function cartReducer(state, action) {
  switch (action.type) {
    case "LOAD":
      return action.payload
        .filter((item) => item?.id != null)
        .map((item) => ({
          ...item,
          id: Number(item.id),
          price: Number(item.price) || 0,
          quantity: Math.max(1, Number(item.quantity) || 1),
        }));

    case "ADD": {
      const exists = state.find(
        (item) => item.id === action.payload.id
      );

      if (exists) {
        return state.map((item) =>
          item.id === action.payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...state,
        { ...action.payload, quantity: 1 },
      ];
    }

    case "REMOVE":
      return state.filter(
        (item) => item.id !== action.payload
      );

    case "INCREASE":
      return state.map((item) =>
        item.id === action.payload
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );

    case "DECREASE":
      return state
        .map((item) =>
          item.id === action.payload
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0);

    case "CLEAR":
      return [];

    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, initialCart);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let frameId

    try {
      const saved = localStorage.getItem("cart");

      if (saved) {
        const parsedCart = JSON.parse(saved);

        if (Array.isArray(parsedCart)) {
          dispatch({
            type: "LOAD",
            payload: parsedCart,
          });
        }
      }
    } catch (e) {
      console.error("Could not read cart", e);
    }

    frameId = requestAnimationFrame(() => setLoaded(true));

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart, loaded]);

  function addToCart(product) {
    if (!product?.id) return false;

    dispatch({
      type: "ADD",
      payload: {
        ...product,
        id: Number(product.id),
        price: Number(product.price) || 0,
      },
    });
    return true;
  }

  function removeFromCart(id) {
    dispatch({ type: "REMOVE", payload: id });
  }

  function increaseQty(id) {
    dispatch({ type: "INCREASE", payload: id });
  }

  function decreaseQty(id) {
    dispatch({ type: "DECREASE", payload: id });
  }

  function clearCart() {
    dispatch({ type: "CLEAR" });
  }

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        loaded,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}