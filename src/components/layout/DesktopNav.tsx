import { NavLink } from 'react-router'
import { mainNav } from '@/data'
import { cn } from '@/lib/utils'

/** Main category nav, shown from the `lg` breakpoint. Active and hover states use a growing underline. */
export function DesktopNav() {
  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-5 xl:gap-7">
        {mainNav.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'group relative inline-flex min-h-11 items-center text-small font-medium',
                  item.sale ? 'text-sale' : 'text-ink',
                  isActive && 'is-active',
                )
              }
            >
              {item.label}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-0 bottom-2.5 h-px origin-left scale-x-0 transition-transform duration-base ease-enter',
                  'group-hover:scale-x-100 group-[.is-active]:scale-x-100',
                  item.sale ? 'bg-sale' : 'bg-ink',
                )}
              />
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
