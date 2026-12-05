import React from 'react'
import { Star, StarHalf } from 'lucide-react'

interface RatingProps {
  /** 0 to 5, in halves */
  value: number
  text?: string
  color?: string
}

/** Star `position` (1 to 5) for `value`: full, half or empty */
const starFill = (value: number, position: number): 'full' | 'half' | 'empty' =>
  value >= position ? 'full' : value >= position - 0.5 ? 'half' : 'empty'

const Rating = ({ value, text, color = '#D4AF37' }: RatingProps) => {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="sr-only">Rated {value} out of 5</span>
      <span className="inline-flex items-center gap-0.5" style={{ color }} aria-hidden="true">
        {[1, 2, 3, 4, 5].map((position) => {
          const fill = starFill(value, position)
          return (
            <span key={position} className="relative inline-flex">
              <Star className="size-4" fill={fill === 'full' ? 'currentColor' : 'none'} />
              {fill === 'half' && (
                <StarHalf className="absolute inset-0 size-4" fill="currentColor" />
              )}
            </span>
          )
        })}
      </span>
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </span>
  )
}

export default Rating
