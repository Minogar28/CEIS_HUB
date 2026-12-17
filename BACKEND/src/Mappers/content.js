/** Mappers de contenido → FRONTEND/src/types/{news,events,contact}.types.ts */
const iso = (value) => (value ? new Date(value).toISOString() : undefined);

const toNewsDto = (n) => ({
  id: String(n.id),
  title: n.title,
  slug: n.slug,
  category: n.category,
  publishedAt: iso(n.publishedAt),
  author: { name: n.authorName, role: n.authorRole, avatar: n.authorAvatarUrl || undefined },
  readTime: n.readTime,
  excerpt: n.excerpt,
  content: n.content,
  imageUrl: n.imageUrl || undefined,
  isFeatured: n.isFeatured,
  tags: n.tags || [],
  links: n.links || [],
  createdAt: iso(n.createdAt),
  updatedAt: iso(n.updatedAt),
});

const toEventDto = (e) => ({
  id: String(e.id),
  title: e.title,
  slug: e.slug,
  type: e.type,
  status: e.status,
  startDate: e.date,
  endDate: e.endDate || undefined,
  time: e.time,
  location: e.location,
  isVirtual: e.isVirtual,
  virtualLink: e.virtualLink || undefined,
  description: e.description,
  fullDescription: e.fullDescription,
  imageUrl: e.imageUrl || undefined,
  capacity: e.capacity ?? undefined,
  registeredCount: Number((e.get && e.get('registeredCount')) || 0),
  speaker: e.speaker || undefined,
  requirements: e.requirements || [],
  tags: e.tags || [],
  createdAt: iso(e.createdAt),
  updatedAt: iso(e.updatedAt),
});

const toRegistrationDto = (r) => ({
  id: String(r.id),
  eventId: String(r.eventId),
  name: r.name,
  email: r.email,
  studentCode: r.studentCode,
  semester: r.semester,
  createdAt: iso(r.createdAt),
});

const toContactMessageDto = (m) => ({
  id: String(m.id),
  name: m.name,
  email: m.email,
  subject: m.subject,
  message: m.message,
  status: m.status,
  createdAt: iso(m.createdAt),
  updatedAt: iso(m.updatedAt),
});

module.exports = { toNewsDto, toEventDto, toRegistrationDto, toContactMessageDto };
