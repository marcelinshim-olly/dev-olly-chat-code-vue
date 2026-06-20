import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import isToday from 'dayjs/plugin/isToday'
import isYesterday from 'dayjs/plugin/isYesterday'
import calendar from 'dayjs/plugin/calendar'

dayjs.extend(relativeTime)
dayjs.extend(isToday)
dayjs.extend(isYesterday)
dayjs.extend(calendar)

export function formatMessageTime(date) {
  const d = dayjs(date)
  if (!d.isValid()) return ''
  if (d.isToday()) return d.format('h:mm A')
  if (d.isYesterday()) return 'Yesterday'
  if (d.year() === dayjs().year()) return d.format('MMM D')
  return d.format('MMM D, YYYY')
}

export function formatLastSeen(date) {
  if (!date) return ''
  const d = dayjs(date)
  if (!d.isValid()) return ''
  if (d.isToday()) return `Last seen today at ${d.format('h:mm A')}`
  if (d.isYesterday()) return 'Last seen yesterday'
  return `Last seen ${d.fromNow()}`
}

export function formatDate(date) {
  const d = dayjs(date)
  return d.isValid() ? d.format('MMM D, YYYY h:mm A') : ''
}

export function timeFromNow(date) {
  const d = dayjs(date)
  return d.isValid() ? d.fromNow() : ''
}
