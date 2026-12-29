import type { Metadata } from "next";
import { GalleryClient } from "./GalleryClient";

export const metadata: Metadata = {
  title: "Galeri",
  description: "Arsip dokumentasi visual dan fotografi karya Alif Ikhwan.",
};

export default function GalleryPage() {
  return <GalleryClient />;
}
