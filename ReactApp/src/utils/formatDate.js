export function formatDate(date) {
  return date ? new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric" })
    .format(new Date(`${date}T00:00:00`)) : "Geen datum";
}
