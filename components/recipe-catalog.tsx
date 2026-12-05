"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChefHat,
  Clock3,
  CookingPot,
  Eye,
  Flame,
  Gauge,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Utensils,
  UsersRound,
} from "lucide-react";
import { RecipeCardActions } from "@/components/recipe-card-actions";

type Recipe = Record<string, unknown> & { id: string | number };
type FilterKey =
  | "difficulty"
  | "servings"
  | "meal"
  | "cookTime"
  | "prepTime"
  | "calories";
type Filters = Record<FilterKey, string[]>;

const EMPTY_FILTERS: Filters = {
  difficulty: [],
  servings: [],
  meal: [],
  cookTime: [],
  prepTime: [],
  calories: [],
};

const FILTER_GROUPS: {
  key: FilterKey;
  title: string;
  icon: typeof Star;
  options: { label: string; value: string }[];
}[] = [
  {
    key: "difficulty",
    title: "Zorluk",
    icon: Flame,
    options: [
      { label: "Kolay", value: "easy" },
      { label: "Orta", value: "medium" },
      { label: "Zor", value: "hard" },
    ],
  },
  {
    key: "servings",
    title: "Kişi sayısı",
    icon: UsersRound,
    options: [],
  },
  {
    key: "meal",
    title: "Öğün",
    icon: Utensils,
    options: [],
  },
  {
    key: "cookTime",
    title: "Pişirme süresi",
    icon: CookingPot,
    options: [],
  },
  {
    key: "prepTime",
    title: "Hazırlık süresi",
    icon: Clock3,
    options: [],
  },
  {
    key: "calories",
    title: "Kalori",
    icon: Flame,
    options: [],
  },
];

function getRecipeName(recipe: Recipe) {
  const name =
    recipe.isim ??
    recipe.name ??
    recipe.title ??
    recipe.recipe_name ??
    recipe.food_name;
  return typeof name === "string" && name.trim()
    ? name.trim()
    : "İsimsiz tarif";
}

function getRecipePrice(recipe: Recipe) {
  let hash = 0;
  const seed = `${recipe.id}-${getRecipeName(recipe)}`;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return 25 + (hash % 96);
}

function getRecipeRating(id: string | number) {
  const ratings = [2, 2.5, 3, 3.5, 4, 4.5, 5];
  const numericId = Number(id);
  if (Number.isSafeInteger(numericId) && numericId >= 0) {
    return ratings[numericId % ratings.length];
  }

  let hash = 0;
  for (const character of String(id)) {
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  }
  return ratings[hash % ratings.length];
}

function getOptionalNumber(value: unknown) {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function getRecipeDifficulty(recipe: Recipe) {
  const savedDifficulty = normalize(recipe.difficulty);
  const ingredientCount = Array.isArray(recipe.ingredients)
    ? recipe.ingredients.length
    : 0;
  const instructionCount = Array.isArray(recipe.instructions)
    ? recipe.instructions.length
    : 0;
  const cookTime = getOptionalNumber(recipe.cook_time_minutes) ?? 0;
  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients.filter((ingredient): ingredient is string => typeof ingredient === "string")
    : [];
  const meatKeywords =
    /\b(chicken|beef|lamb|pork|shrimp|prawn|fish|salmon|tuna|turkey|meat|keema|kebab|scampi|mutton|sausage|bacon|duck|crab)\b/i;
  const includesMeat = meatKeywords.test(
    `${getRecipeName(recipe)} ${ingredients.join(" ")}`,
  );

  if (
    savedDifficulty === "hard" ||
    cookTime >= 40 ||
    (ingredientCount >= 14 && instructionCount >= 8)
  ) {
    return "hard";
  }

  if (
    savedDifficulty === "medium" ||
    includesMeat ||
    cookTime >= 25 ||
    ingredientCount >= 10 ||
    instructionCount >= 7
  ) {
    return "medium";
  }

  return "easy";
}

function normalize(value: unknown) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getMeal(recipe: Recipe) {
  const meal =
    recipe.meal_type ??
    recipe.meal ??
    recipe.meal_category ??
    recipe.course;
  const values = Array.isArray(meal) ? meal : [meal];
  return values.filter(
    (value): value is string => typeof value === "string" && value.trim().length > 0,
  );
}

const MEAL_OPTIONS = [
  { label: "Kahvaltı", value: "breakfast" },
  { label: "Öğle yemeği", value: "lunch" },
  { label: "Akşam yemeği", value: "dinner" },
  { label: "Atıştırmalık", value: "snacks" },
  { label: "İçecekler", value: "beverages" },
];

function getMealCategories(recipe: Recipe) {
  const categories = new Set<string>();
  for (const meal of getMeal(recipe)) {
    const normalized = normalize(meal);
    if (normalized === "breakfast") categories.add("breakfast");
    if (normalized === "lunch") categories.add("lunch");
    if (normalized === "dinner") categories.add("dinner");
    if (["snack", "snacks", "appetizer"].includes(normalized)) {
      categories.add("snacks");
    }
    if (["beverage", "beverages"].includes(normalized)) {
      categories.add("beverages");
    }
  }
  return [...categories];
}

function hasValue(recipe: Recipe, key: FilterKey, value: string) {
  switch (key) {
    case "difficulty":
      return getRecipeDifficulty(recipe) === value;
    case "servings": {
      const servings = getOptionalNumber(recipe.servings);
      if (servings === null) return false;
      if (value === "1-2") return servings >= 1 && servings <= 2;
      if (value === "3-4") return servings >= 3 && servings <= 4;
      return value === "5-max" && servings >= 5;
    }
    case "meal":
      return getMealCategories(recipe).includes(value);
    case "cookTime": {
      const cookTime = getOptionalNumber(recipe.cook_time_minutes);
      if (cookTime === null) return false;
      if (value === "0-10") return cookTime >= 0 && cookTime < 10;
      if (value === "10-15") return cookTime >= 10 && cookTime < 15;
      return value === "15-max" && cookTime >= 15;
    }
    case "prepTime": {
      const prepTime = getOptionalNumber(recipe.prep_time_minutes);
      if (prepTime === null) return false;
      if (value === "5-10") return prepTime >= 5 && prepTime < 10;
      if (value === "10-15") return prepTime >= 10 && prepTime < 15;
      return value === "15-max" && prepTime >= 15;
    }
    case "calories": {
      const calories = getOptionalNumber(recipe.calories_per_serving);
      if (calories === null) return false;
      if (value === "90-120") return calories >= 90 && calories < 120;
      if (value === "120-150") return calories >= 120 && calories < 150;
      return value === "150-max" && calories >= 150;
    }
  }
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => {
        const isFull = index < Math.floor(rating);
        const isHalf = index === Math.floor(rating) && rating % 1 !== 0;
        return (
          <span key={index} className="relative inline-flex">
            <Star
              size={13}
              className="text-amber-500"
              fill={isFull ? "currentColor" : "none"}
            />
            {isHalf && (
              <Star
                size={13}
                fill="currentColor"
                className="absolute left-0 top-0 text-amber-500 [clip-path:inset(0_50%_0_0)]"
              />
            )}
          </span>
        );
      })}
    </span>
  );
}

function FeaturedRecipeSlider({ recipes }: { recipes: Recipe[] }) {
  const featuredRecipes = useMemo(
    () =>
      recipes
        .filter((recipe) => getRecipeRating(recipe.id) >= 4)
        .sort((first, second) => getRecipeRating(second.id) - getRecipeRating(first.id)),
    [recipes],
  );
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (featuredRecipes.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % featuredRecipes.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [featuredRecipes.length]);

  if (featuredRecipes.length === 0) return null;

  const recipe = featuredRecipes[activeIndex % featuredRecipes.length];
  const image = typeof recipe.image === "string" ? recipe.image : "";
  const rating = getRecipeRating(recipe.id);

  const showPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? featuredRecipes.length - 1 : current - 1,
    );
  };
  const showNext = () => {
    setActiveIndex((current) => (current + 1) % featuredRecipes.length);
  };

  return (
    <section
      aria-label="Öne çıkan tarifler"
      className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-amber-950 via-orange-900 to-rose-900 shadow-xl"
    >
      {image && (
        <img
          key={String(recipe.id)}
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-65 transition-opacity duration-500"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />
      <div className="relative flex min-h-[320px] flex-col justify-between gap-8 p-6 text-white sm:min-h-[350px] sm:p-9 md:flex-row md:items-end md:p-12">
        <div className="max-w-2xl">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] backdrop-blur">
            <Star aria-hidden="true" size={14} fill="currentColor" />
            4–5 yıldızlı favoriler
          </span>
          <h2 className="mb-3 text-3xl font-extrabold leading-tight drop-shadow sm:text-4xl md:text-5xl">
            {getRecipeName(recipe)}
          </h2>
          <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur">
              <RatingStars rating={rating} />
              <span className="font-bold">{rating.toFixed(1)} / 5</span>
            </span>
            <span>Özenle seçilmiş tarifler arasından</span>
          </div>
          <Link
            href={`/tarif/${recipe.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-amber-950 shadow-lg transition hover:bg-orange-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-amber-900"
          >
            Tarifi keşfet
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>

        <div className="flex items-center justify-between gap-4 md:justify-end">
          <span className="text-sm font-medium text-white/75">
            {activeIndex + 1} / {featuredRecipes.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Önceki öne çıkan tarif"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronLeft aria-hidden="true" size={22} />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Sonraki öne çıkan tarif"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ChevronRight aria-hidden="true" size={22} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RecipeCatalog({ recipes }: { recipes: Recipe[] }) {
  const [draftFilters, setDraftFilters] = useState<Filters>(EMPTY_FILTERS);
  const [activeFilters, setActiveFilters] = useState<Filters>(EMPTY_FILTERS);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const prices = useMemo(() => recipes.map(getRecipePrice), [recipes]);
  const maxCalories = useMemo(
    () =>
      Math.max(
        150,
        ...recipes
          .map((recipe) => getOptionalNumber(recipe.calories_per_serving))
          .filter((calories): calories is number => calories !== null),
      ),
    [recipes],
  );
  const maxServings = useMemo(
    () =>
      Math.max(
        5,
        ...recipes
          .map((recipe) => getOptionalNumber(recipe.servings))
          .filter((servings): servings is number => servings !== null),
      ),
    [recipes],
  );
  const maxCookTime = useMemo(
    () =>
      Math.max(
        15,
        ...recipes
          .map((recipe) => getOptionalNumber(recipe.cook_time_minutes))
          .filter((duration): duration is number => duration !== null),
      ),
    [recipes],
  );
  const maxPrepTime = useMemo(
    () =>
      Math.max(
        15,
        ...recipes
          .map((recipe) => getOptionalNumber(recipe.prep_time_minutes))
          .filter((duration): duration is number => duration !== null),
      ),
    [recipes],
  );
  const cookTimeOptions = [
    { label: "0–10 dk", value: "0-10" },
    { label: "10–15 dk", value: "10-15" },
    { label: `15–${maxCookTime} dk`, value: "15-max" },
  ];
  const prepTimeOptions = [
    { label: "5–10 dk", value: "5-10" },
    { label: "10–15 dk", value: "10-15" },
    { label: `15–${maxPrepTime} dk`, value: "15-max" },
  ];
  const calorieOptions = [
    { label: "90–120 kcal", value: "90-120" },
    { label: "120–150 kcal", value: "120-150" },
    { label: `150–${maxCalories} kcal`, value: "150-max" },
  ];
  const servingsOptions = [
    { label: "1–2 kişi", value: "1-2" },
    { label: "3–4 kişi", value: "3-4" },
    { label: `5–${maxServings} kişi`, value: "5-max" },
  ];
  const mealOptions = useMemo(() => {
    const counts = new Map(MEAL_OPTIONS.map(({ value }) => [value, 0]));
    for (const recipe of recipes) {
      for (const value of getMealCategories(recipe)) {
        counts.set(value, (counts.get(value) ?? 0) + 1);
      }
    }
    return MEAL_OPTIONS.map((option) => ({
      ...option,
      count: counts.get(option.value) ?? 0,
    }));
  }, [recipes]);
  const minPrice = prices.length ? Math.min(...prices) : 0;
  const maxPrice = prices.length ? Math.max(...prices) : 0;
  const priceRanges = useMemo(() => {
    if (prices.length === 0) return [];

    const ranges: { min: number; max: number }[] = [];
    let start = minPrice;
    while (start <= maxPrice) {
      const nextBoundary = Math.ceil((start + 1) / 25) * 25;
      const end = Math.min(maxPrice, Math.max(start, nextBoundary));
      ranges.push({ min: start, max: end });
      start = end + 1;
    }
    return ranges;
  }, [maxPrice, minPrice, prices.length]);
  const [draftPriceMin, setDraftPriceMin] = useState<number | null>(null);
  const [draftPriceMax, setDraftPriceMax] = useState<number | null>(null);
  const [draftPricePreset, setDraftPricePreset] = useState("");
  const [activePrice, setActivePrice] = useState<
    [number | null, number | null] | null
  >(null);

  const filteredRecipes = useMemo(
    () =>
      recipes.filter((recipe) => {
        const matchesOptions = (Object.keys(activeFilters) as FilterKey[]).every(
          (key) => {
            const selected = activeFilters[key];
            return selected.length === 0 || selected.some((value) => hasValue(recipe, key, value));
          },
        );
        if (!matchesOptions) return false;
        if (!activePrice) return true;
        const price = getRecipePrice(recipe);
        return (
          price >= (activePrice[0] ?? minPrice) &&
          price <= (activePrice[1] ?? maxPrice)
        );
      }),
    [activeFilters, activePrice, maxPrice, minPrice, recipes],
  );
  const draftFilterCount =
    Object.values(draftFilters).reduce(
      (count, selectedValues) => count + selectedValues.length,
      0,
    ) + (draftPriceMin !== null || draftPriceMax !== null ? 1 : 0);

  const toggleOption = (key: FilterKey, value: string) => {
    setDraftFilters((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((selected) => selected !== value)
        : [...current[key], value],
    }));
  };

  const clearFilters = () => {
    setDraftFilters(EMPTY_FILTERS);
    setActiveFilters(EMPTY_FILTERS);
    setDraftPriceMin(null);
    setDraftPriceMax(null);
    setDraftPricePreset("");
    setActivePrice(null);
  };

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <FeaturedRecipeSlider recipes={recipes} />

      <div
        id="urunler"
        className="mb-6 flex items-center gap-3 border-b border-orange-200 pb-4"
      >
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Ürünler</h1>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-900">
          {filteredRecipes.length} Tarif
        </span>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-5 lg:sticky lg:top-24">
          <div className="mb-0 lg:mb-4">
            <div className="hidden items-center gap-2 lg:flex">
              <SlidersHorizontal className="text-orange-700" size={20} />
              <h2 className="text-lg font-bold text-gray-900">Filtreler</h2>
            </div>
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="recipe-filter-controls"
              onClick={() => setFiltersOpen((open) => !open)}
              className="flex min-h-11 w-full items-center justify-between gap-3 lg:hidden"
            >
              <span className="inline-flex items-center gap-2 font-semibold text-gray-900">
                <SlidersHorizontal className="text-orange-700" size={19} />
                Filtreler
                {draftFilterCount > 0 && (
                  <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-900">
                    {draftFilterCount}
                  </span>
                )}
              </span>
              <ChevronDown
                aria-hidden="true"
                size={19}
                className={`text-gray-500 transition-transform ${filtersOpen ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          <div
            id="recipe-filter-controls"
            className={`${filtersOpen ? "block" : "hidden"} lg:block`}
          >
          <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1 lg:max-h-[65vh]">
            {FILTER_GROUPS.map(({ key, title, icon: Icon, options }) => {
              const visibleOptions: {
                label: string;
                value: string;
                count?: number;
              }[] =
                key === "meal"
                  ? mealOptions
                  : key === "calories"
                    ? calorieOptions
                    : key === "servings"
                      ? servingsOptions
                    : key === "cookTime"
                      ? cookTimeOptions
                      : key === "prepTime"
                        ? prepTimeOptions
                    : options.map((option) => ({ ...option }));
              return (
                <fieldset key={key} className="border-b border-gray-100 pb-3 last:border-0">
                  <legend className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <Icon aria-hidden="true" size={16} className="text-orange-700" />
                    {title}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {visibleOptions.map(({ label, value, count }) => {
                      const selected = draftFilters[key].includes(value);
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleOption(key, value)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? "border-orange-700 bg-orange-700 text-white"
                              : "border-gray-200 bg-white text-gray-600 hover:border-orange-300 hover:bg-orange-50"
                          }`}
                        >
                          {label}
                          {count !== undefined && (
                            <span className="ml-1 opacity-70">({count})</span>
                          )}
                        </button>
                      );
                    })}
                    {key === "meal" && mealOptions.length === 0 && (
                      <p className="text-xs text-gray-500">Öğün bilgisi bulunamadı.</p>
                    )}
                  </div>
                </fieldset>
              );
            })}

            <fieldset>
              <legend className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800">
                <span aria-hidden="true" className="text-orange-700">$</span>
                Fiyat aralığı
              </legend>
              <label className="sr-only" htmlFor="price-range">
                Hazır fiyat aralığı seç
              </label>
              <select
                id="price-range"
                value={draftPricePreset}
                onChange={(event) => {
                  const selectedRange = event.target.value;
                  setDraftPricePreset(selectedRange);
                  if (!selectedRange) {
                    setDraftPriceMin(null);
                    setDraftPriceMax(null);
                    return;
                  }
                  const [min, max] = selectedRange.split("-").map(Number);
                  setDraftPriceMin(min);
                  setDraftPriceMax(max);
                }}
                className="mb-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                <option value="">Hazır aralık seç</option>
                {priceRanges.map(({ min, max }) => (
                  <option key={`${min}-${max}`} value={`${min}-${max}`}>
                    ${min} – ${max}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2">
                <label className="sr-only" htmlFor="min-price">En düşük fiyat</label>
                <input
                  id="min-price"
                  type="number"
                  min="0"
                  step="any"
                  placeholder={String(minPrice)}
                  value={draftPriceMin ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDraftPricePreset("");
                    setDraftPriceMin(
                      value === ""
                        ? null
                        : Number.isFinite(Number(value))
                          ? Math.max(0, Number(value))
                          : null,
                    );
                  }}
                  className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
                <span className="text-gray-400">–</span>
                <label className="sr-only" htmlFor="max-price">En yüksek fiyat</label>
                <input
                  id="max-price"
                  type="number"
                  min="0"
                  step="any"
                  placeholder={String(maxPrice)}
                  value={draftPriceMax ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDraftPricePreset("");
                    setDraftPriceMax(
                      value === ""
                        ? null
                        : Number.isFinite(Number(value))
                          ? Math.max(0, Number(value))
                          : null,
                    );
                  }}
                  className="w-full rounded-lg border border-gray-200 px-2 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
              <p className="mt-1 text-xs text-gray-400">
                Aralık: ${minPrice} – ${maxPrice}
              </p>
            </fieldset>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50"
            >
              <RotateCcw aria-hidden="true" size={15} />
              Filtreyi temizle
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveFilters(draftFilters);
                setActivePrice(
                  draftPriceMin !== null || draftPriceMax !== null
                    ? [draftPriceMin, draftPriceMax]
                    : null,
                );
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-orange-700 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2"
            >
              <SlidersHorizontal aria-hidden="true" size={15} />
              Filtrele
            </button>
          </div>
          </div>
        </aside>

        <div>
          {filteredRecipes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center">
              <ChefHat className="mx-auto mb-3 text-orange-400" size={36} />
              <p className="font-semibold text-gray-800">Bu filtrelere uygun tarif bulunamadı.</p>
              <p className="mt-1 text-sm text-gray-500">Filtreleri değiştirip tekrar deneyebilirsin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredRecipes.map((item) => {
                const rating = getRecipeRating(item.id);
                const recipeName = getRecipeName(item);
                const difficulty = getRecipeDifficulty(item);
                const servings = getOptionalNumber(item.servings);
                const cookTime = getOptionalNumber(item.cook_time_minutes);
                const calories = getOptionalNumber(item.calories_per_serving);
                const price = getRecipePrice(item);
                const image = typeof item.image === "string" ? item.image : "";

                return (
                  <article
                    key={item.id}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="relative">
                      {image ? (
                        <img src={image} alt={recipeName} className="h-48 w-full object-cover" />
                      ) : (
                        <div className="flex h-48 items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100">
                          <ChefHat aria-hidden="true" className="text-amber-800/40" size={54} />
                        </div>
                      )}
                      <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-amber-800 shadow">
                        ${price}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="mb-3 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950">
                          <Clock3 aria-hidden="true" size={14} />
                          Pişirme: {cookTime === null ? "—" : `${cookTime} dk`}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-900">
                          <Flame aria-hidden="true" size={14} />
                          Kalori: {calories === null ? "—" : `${calories} kcal`}
                        </span>
                      </div>
                      <div className="mb-3 flex items-start gap-2">
                        <h2 className="min-w-0 flex-1 break-words text-lg font-bold leading-tight text-gray-900">
                          {recipeName}
                        </h2>
                        <div
                          className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-sm font-bold text-amber-800"
                          aria-label={`${rating.toFixed(1)} yıldız, 5 üzerinden`}
                        >
                          {rating.toFixed(1)}
                          <Star aria-hidden="true" size={15} fill="currentColor" />
                        </div>
                      </div>

                      <span
                        className={`mb-3 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                          difficulty === "hard"
                            ? "bg-red-50 text-red-800"
                            : difficulty === "medium"
                              ? "bg-amber-50 text-amber-800"
                              : "bg-green-50 text-green-800"
                        }`}
                      >
                        <Gauge aria-hidden="true" size={14} />
                        Zorluk: {difficulty === "hard" ? "Zor" : difficulty === "medium" ? "Orta" : "Kolay"}
                      </span>

                      <div className="mb-5 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-900">
                          <UsersRound aria-hidden="true" size={14} />
                          {servings === null ? "Porsiyon belirtilmemiş" : `${servings} kişilik`}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-yellow-50 px-2.5 py-1.5">
                          <RatingStars rating={rating} />
                        </span>
                      </div>

                      <div className="mt-auto">
                        <Link
                          href={`/tarif/${item.id}`}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-950 px-4 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-amber-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
                        >
                          <Eye aria-hidden="true" size={18} />
                          Tarifi İncele
                        </Link>
                        <RecipeCardActions recipeId={item.id} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
