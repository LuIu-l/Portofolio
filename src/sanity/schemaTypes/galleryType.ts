import { defineType, defineField } from 'sanity'

export const galleryType = defineType({
  name: 'gallery',
  title: 'Galeri Visual',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Judul Foto',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      title: 'File Foto',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Kategori Foto',
      type: 'string',
      options: {
        list: [
          { title: 'Street Photography', value: 'Street' },
          { title: 'Portrait', value: 'Portrait' },
          { title: 'Cinematic / Movie Mood', value: 'Cinematic' },
          { title: 'Event / Dokumentasi', value: 'Event' },
          { title: 'Lainnya', value: 'Other' },
        ],
      },
      initialValue: 'Cinematic',
    }),
    defineField({
      name: 'cameraDetails',
      title: 'Detail Kamera & Lensa (EXIF)',
      type: 'string',
      description: 'Contoh: Sony A6000 · 35mm f/1.8 · ISO 100',
    }),
    defineField({
      name: 'location',
      title: 'Lokasi Pengambilan',
      type: 'string',
      description: 'Contoh: Margahayu, Bandung',
    }),
    defineField({
      name: 'order',
      title: 'Urutan Tampil',
      type: 'number',
      initialValue: 0,
    }),
  ],
})
