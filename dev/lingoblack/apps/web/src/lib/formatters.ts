import { Fragment, createElement, useMemo, type ReactNode } from "react"
import { useOptionalViewer } from "@/components/session-provider"

type MessageValues = Record<string, string | number>

/** Plural forms keyed by `Intl.PluralRules` category. `other` is always required. */
type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & {
  other: string
}

/** Renderers for `<tag>…</tag>` in a template, the same syntax react-intl and next-intl use. */
type RichTags = Record<string, (chunk: string) => ReactNode>

export type Formatters = {
  number: (value: number) => string
  /** `ratio` is 0–1, so 0.05 formats as "5%". `signed` adds "+" to gains. */
  percent: (ratio: number, options?: { signed?: boolean }) => string
  /** Name of a BCP 47 language in the UI locale, e.g. "es" → "Spanish". */
  languageName: (tag: string) => string
  /** "4 minutes", or whole hours from 60 minutes up ("3 hours"). */
  duration: (minutes: number) => string
  /**
   * How far `date` is from `now`, in the largest unit that fits:
   * "in 5 minutes", "in 14 hours", "in 5 days", "in 2 months", "in 1 year".
   */
  relativeTime: (date: Date, now: Date) => string
  /** "M" (narrow), "Mon" (short) or "Monday" (long). */
  weekday: (date: Date, width: "narrow" | "short" | "long") => string
  /** 1 = Monday … 7 = Sunday, from the UI locale's region. */
  firstDayOfWeek: number
  /**
   * A calendar day written as "YYYY-MM-DD", spelled out: "November 20, 2026".
   * Read as UTC, so it never slips a day in the viewer's time zone.
   */
  calendarDate: (isoDate: string) => string
  /** The day a moment fell on where the viewer is: "November 20, 2026". */
  day: (moment: Date) => string
  format: (template: string, values?: MessageValues) => string
  plural: (
    count: number,
    forms: PluralMessage,
    values?: MessageValues
  ) => string
  /**
   * Like `format`, or `plural` when given plural forms (using `values.count`),
   * but renders `<tag>…</tag>` through `tags`. Tags don't nest.
   */
  rich: (
    message: string | PluralMessage,
    tags: RichTags,
    values?: MessageValues
  ) => ReactNode[]
}

const tagPattern = /<(\w+)>(.*?)<\/\1>/g

type WeekInfoLocale = Intl.Locale & {
  getWeekInfo?: () => { firstDay: number }
  weekInfo?: { firstDay: number }
}

// Intl.Locale week info is not in every engine yet (Firefox lacks it); Monday is the ISO default.
function localeFirstDay(locale: string): number {
  const info = new Intl.Locale(locale) as WeekInfoLocale
  return (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay ?? 1
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    return values[key] ?? match
  })
}

function createFormatters(locale: string): Formatters {
  const numberFormat = new Intl.NumberFormat(locale)
  const percentFormat = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
  })
  const pluralRules = new Intl.PluralRules(locale)
  const languageNames = new Intl.DisplayNames(locale, { type: "language" })

  const number = (value: number): string => numberFormat.format(value)

  const signedPercentFormat = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  })

  const percent = (ratio: number, options?: { signed?: boolean }): string =>
    (options?.signed ? signedPercentFormat : percentFormat).format(ratio)

  const languageName = (tag: string): string => languageNames.of(tag) ?? tag

  const minuteFormat = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "minute",
    unitDisplay: "long",
  })
  const hourFormat = new Intl.NumberFormat(locale, {
    style: "unit",
    unit: "hour",
    unitDisplay: "long",
  })

  const duration = (minutes: number): string =>
    minutes < 60
      ? minuteFormat.format(minutes)
      : hourFormat.format(Math.round(minutes / 60))

  const relativeFormat = new Intl.RelativeTimeFormat(locale, {
    numeric: "always",
  })

  const relativeTime = (date: Date, now: Date): string => {
    const ms = date.getTime() - now.getTime()
    const sign = ms < 0 ? -1 : 1
    const abs = Math.abs(ms)
    const minutes = abs / 60_000
    const hours = minutes / 60
    const days = hours / 24
    if (hours < 1) {
      return relativeFormat.format(
        sign * Math.max(1, Math.round(minutes)),
        "minute"
      )
    }
    if (days < 1) {
      return relativeFormat.format(sign * Math.round(hours), "hour")
    }
    if (days < 30) {
      return relativeFormat.format(sign * Math.round(days), "day")
    }
    if (days < 365) {
      return relativeFormat.format(sign * Math.round(days / 30), "month")
    }
    return relativeFormat.format(sign * Math.round(days / 365), "year")
  }

  const weekdayFormats = {
    narrow: new Intl.DateTimeFormat(locale, { weekday: "narrow" }),
    short: new Intl.DateTimeFormat(locale, { weekday: "short" }),
    long: new Intl.DateTimeFormat(locale, { weekday: "long" }),
  }

  const weekday = (date: Date, width: "narrow" | "short" | "long"): string =>
    weekdayFormats[width].format(date)

  const firstDayOfWeek = localeFirstDay(locale)

  const calendarDateFormat = new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  })

  // "2026-11-20" parses as UTC midnight, so formatting in UTC keeps the day.
  const calendarDate = (isoDate: string): string =>
    calendarDateFormat.format(new Date(isoDate))

  const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: "long" })
  const day = (moment: Date): string => dayFormat.format(moment)

  const format = (template: string, values: MessageValues = {}): string => {
    const formatted = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [
        key,
        typeof value === "number" ? number(value) : value,
      ])
    )
    return interpolate(template, formatted)
  }

  const selectPlural = (count: number, forms: PluralMessage): string =>
    forms[pluralRules.select(count)] ?? forms.other

  const plural = (
    count: number,
    forms: PluralMessage,
    values: MessageValues = {}
  ): string => format(selectPlural(count, forms), { count, ...values })

  const rich = (
    message: string | PluralMessage,
    tags: RichTags,
    values: MessageValues = {}
  ): ReactNode[] => {
    const template =
      typeof message === "string"
        ? message
        : selectPlural(Number(values.count ?? 0), message)
    const nodes: ReactNode[] = []
    let last = 0
    for (const match of template.matchAll(tagPattern)) {
      const [whole, tag = "", inner = ""] = match
      if (match.index > last) {
        nodes.push(format(template.slice(last, match.index), values))
      }
      const render = tags[tag]
      const text = format(inner, values)
      nodes.push(
        render
          ? createElement(Fragment, { key: match.index }, render(text))
          : text
      )
      last = match.index + whole.length
    }
    if (last < template.length) {
      nodes.push(format(template.slice(last), values))
    }
    return nodes
  }

  return {
    number,
    percent,
    languageName,
    duration,
    relativeTime,
    weekday,
    firstDayOfWeek,
    calendarDate,
    day,
    format,
    plural,
    rich,
  }
}

export function useFormatters(): Formatters {
  // English until a signed-in learner says otherwise.
  const uiLocale = useOptionalViewer()?.uiLocale ?? "en"
  return useMemo(() => createFormatters(uiLocale), [uiLocale])
}
