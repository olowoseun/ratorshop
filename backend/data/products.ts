import type { IProduct } from '../models/product.js'

/** Sample products; the seeder sets `user` to the admin. `reviews` defaults to []. */
export type ProductSeed = Omit<IProduct, 'user' | 'reviews'>

const products: ProductSeed[] = [
  {
    name: 'Airpods Wireless Bluetooth Headphones',
    image: '/images/airpods.jpg',
    description:
      'Bluetooth technology lets you connect it with compatible devices wirelessly High-quality AAC audio offers immersive listening experience Built-in microphone allows you to take calls while working',
    brand: 'Apple',
    category: 'Electronics',
    price: 89.99,
    countInStock: 10,
    rating: 4.5,
    numReviews: 12,
  },
  {
    name: 'iPhone 11 Pro 256GB Memory',
    image: '/images/phone.jpg',
    description:
      'Introducing the iPhone 11 Pro. A transformative triple-camera system that adds tons of capability without complexity. An unprecedented leap in battery life',
    brand: 'Apple',
    category: 'Electronics',
    price: 599.99,
    countInStock: 7,
    rating: 4.0,
    numReviews: 8,
  },
  {
    name: 'Cannon EOS 80D DSLR Camera',
    image: '/images/camera.jpg',
    description:
      'Characterized by versatile imaging specs, the Canon EOS 80D further clarifies itself using a pair of robust focusing systems and an intuitive design',
    brand: 'Cannon',
    category: 'Electronics',
    price: 929.99,
    countInStock: 5,
    rating: 3,
    numReviews: 12,
  },
  {
    name: 'Sony Playstation 4 Pro White Version',
    image: '/images/playstation.jpg',
    description:
      'The ultimate home entertainment center starts with PlayStation. Whether you are into gaming, HD movies, television, music',
    brand: 'Sony',
    category: 'Electronics',
    price: 399.99,
    countInStock: 11,
    rating: 5,
    numReviews: 12,
  },
  {
    name: 'Logitech G-Series Gaming Mouse',
    image: '/images/mouse.jpg',
    description:
      'Get a better handle on your games with this Logitech LIGHTSYNC gaming mouse. The six programmable buttons allow customization for a smooth playing experience',
    brand: 'Logitech',
    category: 'Electronics',
    price: 49.99,
    countInStock: 7,
    rating: 3.5,
    numReviews: 10,
  },
  {
    name: 'Amazon Echo Dot 3rd Generation',
    image: '/images/alexa.jpg',
    description:
      'Meet Echo Dot - Our most popular smart speaker with a fabric design. It is our most compact smart speaker that fits perfectly into small space',
    brand: 'Amazon',
    category: 'Electronics',
    price: 29.99,
    countInStock: 0,
    rating: 4,
    numReviews: 12,
  },
  {
    name: 'The Pragmatic Weekend Coder',
    image: '/images/sample.jpg',
    description:
      'A practical guide to building small software projects in your spare time, from first idea to a working release.',
    brand: 'Northwind Press',
    category: 'Books',
    price: 34.99,
    countInStock: 15,
    rating: 4.5,
    numReviews: 8,
  },
  {
    name: 'Field Guide to Garden Birds',
    image: '/images/sample.jpg',
    description:
      'An illustrated pocket guide to the 120 birds you are most likely to see in parks and gardens, with notes on calls and nesting.',
    brand: 'Harbor Books',
    category: 'Books',
    price: 18.5,
    countInStock: 9,
    rating: 4,
    numReviews: 5,
  },
  {
    name: 'Cast Iron Skillet 26cm',
    image: '/images/sample.jpg',
    description:
      'A pre-seasoned cast iron pan that holds heat evenly, for searing, baking and cooking over a campfire.',
    brand: 'Hearthline',
    category: 'Home & Kitchen',
    price: 42,
    countInStock: 12,
    rating: 4.5,
    numReviews: 21,
  },
  {
    name: 'Pour-Over Coffee Set',
    image: '/images/sample.jpg',
    description:
      'A glass carafe and reusable stainless steel filter for brewing up to four cups of pour-over coffee.',
    brand: 'Hearthline',
    category: 'Home & Kitchen',
    price: 27.99,
    countInStock: 0,
    rating: 3.5,
    numReviews: 6,
  },
  {
    name: 'Trail Running Shoes',
    image: '/images/sample.jpg',
    description:
      'Lightweight running shoes with a grippy outsole and a cushioned midsole for rocky and muddy trails.',
    brand: 'Brightpeak',
    category: 'Sports',
    price: 119.99,
    countInStock: 6,
    rating: 4,
    numReviews: 14,
  },
  {
    name: 'Non-Slip Yoga Mat 6mm',
    image: '/images/sample.jpg',
    description: 'A 6mm cushioned mat with a non-slip surface on both sides and a carrying strap.',
    brand: 'Brightpeak',
    category: 'Sports',
    price: 24.99,
    countInStock: 20,
    rating: 3,
    numReviews: 4,
  },
]

export default products
