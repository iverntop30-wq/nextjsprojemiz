import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { SiteNavbar } from "@/components/site-navbar";
import { RecipeCatalog } from "@/components/recipe-catalog";

async function InstrumentsData() {
    const supabase = await createClient();
    const { data: products, error } = await supabase
        .from("yemekci")
        .select("*");

    if (error) {
        return <p className="text-red-500">Error loading products: {error.message}</p>;
    }



    return <RecipeCatalog recipes={products ?? []} />;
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