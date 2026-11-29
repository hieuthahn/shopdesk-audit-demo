import { config } from "../config";

const money = new Intl.NumberFormat(config.locale, { style: "currency", currency: config.currency });
const date = new Intl.DateTimeFormat(config.locale, { dateStyle: "medium" });
const dateTime = new Intl.DateTimeFormat(config.locale, { dateStyle: "medium", timeStyle: "short" });

export const formatPrice = (cents: number) => money.format(cents / 100);
export const formatDate = (iso: string) => date.format(new Date(iso));
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
