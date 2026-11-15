import { groq } from 'next-sanity'

export const projectsQuery = groq`
  *[_type == "project"] | order(order asc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    category,
    description,
    coverImage,
    tools,
    demoUrl,
    repoUrl
  }
`

export const blogPostsQuery = groq`
  *[_type == "blog"] | order(publishedAt desc) {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    excerpt,
    coverImage
  }
`

export const blogPostBySlugQuery = groq`
  *[_type == "blog" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    publishedAt,
    excerpt,
    coverImage,
    body
  }
`

export const galleryQuery = groq`
  *[_type == "gallery"] | order(order asc, _createdAt desc) {
    _id,
    title,
    "slug": slug.current,
    image,
    category,
    cameraDetails,
    location
  }
`
