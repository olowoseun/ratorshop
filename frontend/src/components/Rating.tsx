import React from 'react'

interface RatingProps {
  /** 0 to 5, in halves */
  value: number
  text?: string
  color?: string
}

/** Font Awesome class for star `position` (1 to 5): full, half or empty. */
const starClass = (value: number, position: number): string =>
  value >= position
    ? 'fas fa-star'
    : value >= position - 0.5
      ? 'fas fa-star-half-alt'
      : 'far fa-star'

const Rating = ({ value, text, color = '#D4AF37' }: RatingProps) => {
  return (
    <div className="rating">
      <span className="sr-only">Rated {value} out of 5</span>
      {[1, 2, 3, 4, 5].map((position) => (
        <span key={position} aria-hidden="true">
          <i style={{ color }} className={starClass(value, position)}></i>
        </span>
      ))}
      <span>{text && text}</span>
    </div>
  )
}

export default Rating
