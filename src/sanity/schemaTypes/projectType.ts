import { defineType, defineField } from 'sanity'

export const projectType = defineType({
  name: 'project',
  title: 'Proyek',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Judul Proyek',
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
      name: 'category',
      title: 'Kategori',
      type: 'string',
      options: {
        list: [
          { title: 'Web Development', value: 'Web Dev' },
          { title: 'UI/UX Design', value: 'Design' },
          { title: 'Mobile App', value: 'Mobile' },
          { title: 'Other', value: 'Other' },
        ],
      },
      initialValue: 'Web Dev',
    }),
    defineField({
      name: 'description',
      title: 'Deskripsi Singkat',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Gambar Sampul / Screenshot',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'tools',
      title: 'Teknologi / Tools',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'demoUrl',
      title: 'Link Live Demo (Opsional)',
      type: 'url',
    }),
    defineField({
      name: 'repoUrl',
      title: 'Link GitHub Repository (Opsional)',
      type: 'url',
    }),
    defineField({
      name: 'order',
      title: 'Urutan Tampil',
      type: 'number',
      initialValue: 0,
    }),
  ],
})
