import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import Link from "next/link";
import { SiteNavbar } from "@/components/site-navbar";
import { RecipeCardActions } from "@/components/recipe-card-actions";
import { ChefHat, Clock3, Eye, Star, UsersRound } from "lucide-react";

function getRecipePrice(seed: string) {
    let hash = 0;
    for (let index = 0; index < seed.length; index += 1) {
        hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
    }

    return 25 + (hash % 96);
}

function getRecipeRating(id: string | number) {
    const numericId = Number(id);
    const ratings = [2, 2.5, 3, 3.5, 4, 4.5, 5];
    if (Number.isSafeInteger(numericId) && numericId >= 0) {
        return ratings[numericId % ratings.length];
    }

    let hash = 0;
    for (const character of String(id)) {
        hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
    }

    return ratings[hash % ratings.length];
}

function getRecipeName(item: Record<string, unknown>) {
    const name = item.isim ?? item.name ?? item.title ?? item.recipe_name ?? item.food_name;
    return typeof name === "string" && name.trim()
        ? name.trim()
        : "İsimsiz tarif";
}

async function InstrumentsData() {
    const supabase = await createClient();
    const { data: products, error } = await supabase
        .from("yemekci")
        .select("*");

    if (error) {
        return <p className="text-red-500">Error loading products: {error.message}</p>;
    }



    return (
        <div className="max-w-7xl mx-auto p-6">


            <div
                id="urunler"
                className="mb-6 flex items-center gap-3 border-b border-orange-200 pb-4"
            >
                <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
                    Ürünler
                </h1>
                <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-900">
                    {products.length} Tarif
                </span>
            </div>

            <div
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
                {products.map((item) => {
                    const rating = getRecipeRating(item.id);
                    const recipeName = getRecipeName(item);
                    const servings = Number(item.servings) || 24;
                    const duration =
                        Number(item.cook_time_minutes) ||
                        Number(item.prep_time_minutes) ||
                        15;
                    const price = getRecipePrice(`${item.id}-${recipeName}`);

                    return (
                        <article
                            key={item.id}
                            className="flex h-full flex-col overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
                        >
                            <div className="relative">
                                {item.image ? (
                                    <img
                                        src={item.image}
                                        alt={recipeName}
                                        className="h-48 w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-48 items-center justify-center bg-gradient-to-br from-orange-50 to-amber-100">
                                        <ChefHat
                                            aria-hidden="true"
                                            className="text-amber-800/40"
                                            size={54}
                                        />
                                    </div>
                                )}
                                <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-amber-800 shadow">
                                    ${price}
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col p-4">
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

                                <div className="mb-5 flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-medium text-orange-900">
                                        <UsersRound aria-hidden="true" size={14} />
                                        {servings} kişilik
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
                                        <Clock3 aria-hidden="true" size={14} />
                                        {duration} dk
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-50 px-2.5 py-1.5 text-xs text-yellow-600">
                                        {Array.from({ length: 5 }, (_, index) => {
                                            if (index < Math.floor(rating)) {
                                                return (
                                                    <Star
                                                        key={index}
                                                        aria-hidden="true"
                                                        size={12}
                                                        className="text-amber-500"
                                                        fill="currentColor"
                                                    />
                                                );
                                            }

                                            if (index === Math.floor(rating) && rating % 1 !== 0) {
                                                return (
                                                    <span
                                                        key={index}
                                                        aria-hidden="true"
                                                        className="relative inline-flex"
                                                    >
                                                        <Star size={12} className="text-amber-500" />
                                                        <Star
                                                            size={12}
                                                            fill="currentColor"
                                                            className="absolute left-0 top-0 text-amber-500 [clip-path:inset(0_50%_0_0)]"
                                                        />
                                                    </span>
                                                );
                                            }

                                            return (
                                                <Star
                                                    key={index}
                                                    aria-hidden="true"
                                                    size={12}
                                                    className="text-amber-500"
                                                />
                                            );
                                        })}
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
        </div>
    );
}

export default function Home() {
    return (
        <div className="bg-gray-100 min-h-screen">
            <SiteNavbar />
            <Suspense
                fallback={
                    <p className="p-6 text-gray-500 text-center mt-10">Loading products...</p>
                }
            >
                <InstrumentsData />
            </Suspense>
        </div>
    );
}