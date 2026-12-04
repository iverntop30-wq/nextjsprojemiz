import { createClient } from "../../../lib/supabase/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function RecipeData({ paramsPromise }) {
    const { id } = await paramsPromise;
    const supabase = await createClient();

    // products2 tablosundan id ile tek satır çekiyoruz
    const { data: recipe, error } = await supabase
        .from("yemekci")
        .select("*")
        .eq("id", Number(id))
        .single();

    if (error || !recipe) {
        notFound();
    }

    // JSONB alanlarını güvenli bir şekilde diziye dönüştürüyoruz
    const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
    const instructions = Array.isArray(recipe.instructions) ? recipe.instructions : [];
    const tags = Array.isArray(recipe.tags) ? recipe.tags : [];

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
            {recipe.image && (
                <img
                    src={recipe.image}
                    alt={recipe.isim}
                    className="w-full h-[400px] object-cover rounded-xl shadow-md mb-8"
                />
            )}

            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {recipe.isim}
            </h1>

            {/* Rozetler */}
            <div className="flex flex-wrap gap-2 mb-6">
                {recipe.cuisine && (
                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-lg text-sm font-medium">
                        {recipe.cuisine}
                    </span>
                )}
                {recipe.difficulty && (
                    <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-lg text-sm font-medium">
                        {recipe.difficulty}
                    </span>
                )}
                {recipe.rating && (
                    <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-lg text-sm font-medium">
                        ★ {recipe.rating} ({recipe.review_count || 0} Değerlendirme)
                    </span>
                )}
            </div>

            {/* Süre ve Porsiyon Bilgileri */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-xl mb-8 border border-gray-100">
                <div>
                    <p className="text-xs text-gray-500">Hazırlık Süresi</p>
                    <p className="font-semibold text-gray-800">{recipe.prep_time_minutes || 0} dk</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Pişirme Süresi</p>
                    <p className="font-semibold text-gray-800">{recipe.cook_time_minutes || 0} dk</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Porsiyon</p>
                    <p className="font-semibold text-gray-800">{recipe.servings || 0} Kişilik</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500">Kalori</p>
                    <p className="font-semibold text-gray-800">{recipe.calories_per_serving || 0} kcal</p>
                </div>
            </div>

            {/* Malzemeler (jsonb) */}
            {ingredients.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-3">Malzemeler</h2>
                    <ul className="list-disc list-inside space-y-1 text-gray-700">
                        {ingredients.map((item, idx) => (
                            <li key={idx}>{item}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Hazırlanışı (jsonb) */}
            {instructions.length > 0 && (
                <div className="mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-3">Hazırlanışı</h2>
                    <ol className="list-decimal list-inside space-y-2 text-gray-700">
                        {instructions.map((step, idx) => (
                            <li key={idx} className="leading-relaxed">{step}</li>
                        ))}
                    </ol>
                </div>
            )}

            {/* Etiketler (jsonb) */}
            {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100">
                    {tags.map((tag, idx) => (
                        <span key={idx} className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-full">
                            #{tag}
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function RecipeDetail({ params }) {
    return (
        <div className="max-w-4xl mx-auto p-6">
            <Suspense fallback={<p className="text-gray-500 py-10 text-center">Tarif yükleniyor...</p>}>
                <RecipeData paramsPromise={params} />
            </Suspense>
        </div>
    );
}