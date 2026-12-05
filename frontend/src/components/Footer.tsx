import React from 'react'

const currentYear = new Date().getFullYear()

const Footer = () => {
  return (
    <footer className="w-full border-t">
      <div className="px-4 py-6 text-center text-sm text-muted-foreground sm:px-6 lg:px-8">
        Copyright &copy; {currentYear} Rator Shop
      </div>
    </footer>
  )
}

export default Footer
