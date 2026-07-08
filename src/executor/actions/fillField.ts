export async function fillField(field: string, value: string) {
  return { action: "fill_field", field, value };
}
