import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAllListingIds,
  getRelatedListings,
  getRoomById,
} from "@/lib/airbnb/listings";
import { getHydratedRoomById } from "@/lib/airbnb/roomTour";
import { RoomDetailPage } from "@/components/sites/airbnb/RoomDetailPage";

export const dynamicParams = true;
export const revalidate = 3600;

export function generateStaticParams() {
  return getAllListingIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const room = getRoomById(id);
  if (!room) {
    return { title: "Listing not found | HavenUSA Stays" };
  }
  return {
    title: `${room.fullTitle} — HavenUSA Stays`,
    description: `${room.locationLabel} · ${room.rating} rating · ${room.nights}`,
  };
}

export default async function RoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const room = await getHydratedRoomById(id);
  if (!room) {
    notFound();
  }
  const related = getRelatedListings(room.id, room.sectionId);
  return <RoomDetailPage room={room} relatedListings={related} />;
}
