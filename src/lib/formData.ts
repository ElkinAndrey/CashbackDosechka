/** Собирает FormData из текстовых полей: в таком виде страницы отправляют данные в action. */
export function toFormData(fields: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    formData.append(key, value);
  }
  return formData;
}
