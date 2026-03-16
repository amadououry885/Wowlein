export const LANGUAGE_OPTIONS = [
  { name: "Pulaar", slug: "pulaar" },
  { name: "Malinke", slug: "malinke" },
  { name: "Soussou", slug: "soussou" },
  { name: "Wamey", slug: "wamey" },
  { name: "French", slug: "french" },
  { name: "English", slug: "english" },
];

export function getLanguageOptionByParam(param) {
  if (!param) {
    return null;
  }

  const normalized = param.trim().toLowerCase();
  return (
    LANGUAGE_OPTIONS.find(
      (option) => option.slug === normalized || option.name.toLowerCase() === normalized,
    ) || null
  );
}

export function getLanguageNameFromParam(param) {
  return getLanguageOptionByParam(param)?.name || param || "";
}

export function getLanguageSlugFromParam(param) {
  return getLanguageOptionByParam(param)?.slug || (param || "").trim().toLowerCase();
}
