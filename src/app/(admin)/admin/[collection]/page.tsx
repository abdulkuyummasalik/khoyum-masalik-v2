"use client";
import { notFound } from "next/navigation";
import { use } from "react";
import ContentPage from "@/admin/pages/ContentPage";
import { COLLECTIONS, isCollectionKey } from "@/admin/lib/schema";

export default function Route({ params }: { params: Promise<{ collection: string }> }) {
  const { collection } = use(params);
  if (!isCollectionKey(collection)) notFound();
  return <ContentPage cfg={COLLECTIONS[collection]} />;
}
