type ClassValue = string | false | null | undefined | Record<string, boolean>;

export function cn(...classes: ClassValue[]) {
  return classes
    .flatMap((cls) => {
      if (!cls) return [];
      if (typeof cls === "string") return [cls];
      return Object.entries(cls)
        .filter(([, active]) => active)
        .map(([key]) => key);
    })
    .join(" ");
}
