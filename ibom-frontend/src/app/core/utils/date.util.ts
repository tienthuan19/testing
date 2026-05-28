/**
 * Date utility functions
 */
export class DateUtil {
  /**
   * Format date to string
   * @param date Date to format
   * @param format Format string (yyyy, MM, dd, HH, mm, ss)
   */
  static format(date: Date | string | number, format: string = 'yyyy-MM-dd'): string {
    const d = date instanceof Date ? date : new Date(date);

    const replacements: { [key: string]: string } = {
      yyyy: d.getFullYear().toString(),
      MM: String(d.getMonth() + 1).padStart(2, '0'),
      dd: String(d.getDate()).padStart(2, '0'),
      HH: String(d.getHours()).padStart(2, '0'),
      mm: String(d.getMinutes()).padStart(2, '0'),
      ss: String(d.getSeconds()).padStart(2, '0'),
    };

    let result = format;
    Object.keys(replacements).forEach((key) => {
      result = result.replace(new RegExp(key, 'g'), replacements[key]);
    });

    return result;
  }

  /**
   * Get time ago string (e.g., "2 hours ago")
   */
  static getTimeAgo(date: Date | string | number): string {
    const d = date instanceof Date ? date : new Date(date);
    const seconds = Math.floor((new Date().getTime() - d.getTime()) / 1000);

    let interval = Math.floor(seconds / 31536000);
    if (interval >= 1) return interval + (interval > 1 ? ' years' : ' year') + ' ago';

    interval = Math.floor(seconds / 2592000);
    if (interval >= 1) return interval + (interval > 1 ? ' months' : ' month') + ' ago';

    interval = Math.floor(seconds / 86400);
    if (interval >= 1) return interval + (interval > 1 ? ' days' : ' day') + ' ago';

    interval = Math.floor(seconds / 3600);
    if (interval >= 1) return interval + (interval > 1 ? ' hours' : ' hour') + ' ago';

    interval = Math.floor(seconds / 60);
    if (interval >= 1) return interval + (interval > 1 ? ' minutes' : ' minute') + ' ago';

    return Math.floor(seconds) + (Math.floor(seconds) > 1 ? ' seconds' : ' second') + ' ago';
  }

  /**
   * Check if date is today
   */
  static isToday(date: Date | string | number): boolean {
    const d = date instanceof Date ? date : new Date(date);
    const today = new Date();
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  }

  /**
   * Check if date is yesterday
   */
  static isYesterday(date: Date | string | number): boolean {
    const d = date instanceof Date ? date : new Date(date);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return (
      d.getDate() === yesterday.getDate() &&
      d.getMonth() === yesterday.getMonth() &&
      d.getFullYear() === yesterday.getFullYear()
    );
  }

  /**
   * Get start of day
   */
  static getStartOfDay(date: Date = new Date()): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /**
   * Get end of day
   */
  static getEndOfDay(date: Date = new Date()): Date {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }
}
