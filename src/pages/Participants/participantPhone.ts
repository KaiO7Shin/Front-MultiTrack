import { formatPhone } from "./detailShared";

export function formatAccountPhone(value: string | undefined) {
  const number = value?.replace(/[\s().-]/g, "");
  const match = number?.match(/^(?:\+261|00261|261|0)?(\d{9})$/);
  return match ? formatPhone(`+261${match[1]}`) : "—";
}
