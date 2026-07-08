export function toId(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
