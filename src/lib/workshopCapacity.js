/**
 * Helper to get the maximum capacity / ratio for a given workshop.
 * By default workshops have a capacity of 10 plazas, but specific sessions
 * (like El Ranero 2ª Sesión 12:00) can have custom ratios (e.g. 8).
 */
export function getWorkshopCapacity(workshop) {
  if (!workshop) return 10;

  // If a string (ID or title) is passed
  if (typeof workshop === "string") {
    if (workshop === "cmvcvvf500000lh01lmoxiu16") return 8;
    return 10;
  }

  // If workshop object has an explicit capacity field
  if (typeof workshop.capacity === "number" && workshop.capacity > 0) {
    return workshop.capacity;
  }

  // Workshop 2ª Sesión (12:00 a 12:45 h) at El Ranero - ratio 8
  if (workshop.id === "cmvcvvf500000lh01lmoxiu16") return 8;
  if (workshop.title && (workshop.title.includes("2ª Sesión") || workshop.title.includes("2a Sesión"))) {
    return 8;
  }
  if (workshop.dateText && workshop.dateText.includes("12:00")) {
    return 8;
  }

  return 10;
}
