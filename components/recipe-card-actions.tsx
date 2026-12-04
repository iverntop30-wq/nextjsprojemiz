"use client";

import { useEffect, useState } from "react";
import { Heart, ShoppingBasket } from "lucide-react";

export function RecipeCardActions({ recipeId }: { recipeId: string | number }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [isInCart, setIsInCart] = useState(false);
  const id = String(recipeId);

  useEffect(() => {
    setIsFavorite(localStorage.getItem(`yemekciiim:favorite:${id}`) === "true");
    setIsInCart(localStorage.getItem(`yemekciiim:cart:${id}`) === "true");
  }, [id]);

  const toggleFavorite = () => {
    const nextValue = !isFavorite;
    localStorage.setItem(`yemekciiim:favorite:${id}`, String(nextValue));
    setIsFavorite(nextValue);
  };

  const toggleCart = () => {
    const nextValue = !isInCart;
    localStorage.setItem(`yemekciiim:cart:${id}`, String(nextValue));
    setIsInCart(nextValue);
  };

  return (
    <div className="flex items-center justify-center gap-6 pt-3">
      <button
        type="button"
        aria-pressed={isFavorite}
        onClick={toggleFavorite}
        className={`inline-flex items-center gap-2 text-sm font-medium transition-colors ${
          isFavorite ? "text-red-700" : "text-gray-600 hover:text-red-700"
        }`}
      >
        <Heart aria-hidden="true" size={18} fill={isFavorite ? "currentColor" : "none"} />
        {isFavorite ? "Favorilerde" : "Favorilere ekle"}
      </button>
      <button
        type="button"
        aria-pressed={isInCart}
        onClick={toggleCart}
        className={`inline-flex items-center gap-2 text-sm font-medium transition-colors ${
          isInCart ? "text-amber-800" : "text-gray-600 hover:text-amber-800"
        }`}
      >
        <ShoppingBasket aria-hidden="true" size={18} />
        {isInCart ? "Sepette" : "Sepete ekle"}
      </button>
    </div>
  );
}
