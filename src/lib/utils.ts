import { clsx, type ClassValue } from 'cn'
import { extendTailwindMerge } from 'cn/config'

/**
 * Class merger that knows the brand type scale and radius tokens.
 * Without this, `cn('text-h1', 'text-ink')` would drop `text-h1`
 * because every unknown `text-*` class is treated as a colour.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: ['display-xl', 'display', 'h1', 'h2', 'h3', 'h4', 'lead', 'copy', 'small', 'label'],
        },
      ],
    },
    theme: {
      radius: ['input', 'card', 'panel', 'panel-lg'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
