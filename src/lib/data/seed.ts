/** 빈 사이트 콘텐츠 기본값과 localStorage 키 */

import type { GalleryItem, NewsItem, Professor, Publication, SiteContent } from "@/types/content";

/*
 * 예시(샘플) 콘텐츠는 두지 않는다. 실제 내용은 모두 Supabase에 있고, 여기 값은
 * DB 응답이 오기 전 첫 렌더와 조회 실패 시의 빈 상태로만 쓰인다.
 */
export const emptyProfessor: Professor = {
  nameKo: "",
  nameEn: "",
  affiliationKr: "",
  affiliationEn: "",
  email: "",
  scholar: "",
  career: [],
};

export const emptyContent: SiteContent = {
  news: [],
  publications: [],
  gallery: [],
  patents: [],
  members: {
    professor: emptyProfessor,
    postdocs: [],
    gradStudents: [],
    phdAlumni: [],
    msAlumni: [],
  },
};

export const STORAGE_KEY = "oepl-site-content";
export const PROFESSOR_STORAGE_KEY = "oepl-professor";

export function loadProfessor(): Professor {
  if (typeof window === "undefined") return emptyProfessor;
  try {
    const raw = localStorage.getItem(PROFESSOR_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Professor;
  } catch {
    /* ignore */
  }
  return emptyProfessor;
}

export function saveProfessorLocal(professor: Professor) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PROFESSOR_STORAGE_KEY, JSON.stringify(professor));
}

export function loadContent(): SiteContent {
  if (typeof window === "undefined") return emptyContent;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const base = raw ? (JSON.parse(raw) as SiteContent) : emptyContent;
    return {
      ...base,
      news: (base.news ?? []).map(normalizeNewsItem),
      publications: (base.publications ?? []).map(normalizePublicationItem),
      gallery: (base.gallery ?? []).map(normalizeGalleryItem),
      members: { ...base.members, professor: loadProfessor() },
    };
  } catch {
    return {
      ...emptyContent,
      news: emptyContent.news.map(normalizeNewsItem),
      members: { ...emptyContent.members, professor: loadProfessor() },
    };
  }
}

function normalizeNewsItem(item: NewsItem & { photoUrl?: string }): NewsItem {
  const photos =
    item.photos?.length
      ? item.photos
      : item.photoUrl
        ? [{ id: 1, url: item.photoUrl, sortOrder: 0 }]
        : [];
  return {
    ...item,
    author: item.author ?? "관리자",
    viewCount: item.viewCount ?? 0,
    pinned: item.pinned ?? false,
    photos,
    files: item.files ?? [],
  };
}

function normalizeGalleryItem(item: GalleryItem & { photos?: { url: string }[] }): GalleryItem {
  const photoUrl =
    item.photoUrl ??
    (item.photos?.length ? item.photos[0].url : undefined);
  return { ...item, photoUrl };
}

function normalizePublicationItem(item: Publication): Publication {
  const publishedAt =
    item.publishedAt?.trim() ||
    (item.createdAt ? item.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10));
  return { ...item, publishedAt };
}

export function saveContent(content: SiteContent) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
}
