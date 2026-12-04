// Load .env before any other module reads process.env
import 'dotenv/config'
import 'colors'

import connectDB from './config/db.js'
import products from './data/products.js'
import users from './data/users.js'
import Order from './models/order.js'
import Product from './models/product.js'
import User from './models/user.js'

const importData = async (): Promise<void> => {
  try {
    await Order.deleteMany()
    await Product.deleteMany()
    await User.deleteMany()

    const newUsers = await User.insertMany(users)
    const adminUser = newUsers[0]?._id
    if (!adminUser) {
      throw new Error('The sample data has no users to own the products.')
    }

    const sampleProducts = products.map((product) => ({ ...product, user: adminUser }))
    await Product.insertMany(sampleProducts)

    console.log(`Data imported!`.green.inverse)
    process.exit()
  } catch (e: unknown) {
    console.error(`${String(e)}`.red.inverse)
    process.exit(1)
  }
}

const destroyData = async (): Promise<void> => {
  try {
    await Order.deleteMany()
    await Product.deleteMany()
    await User.deleteMany()

    console.log(`Data destroyed!`.red.inverse)
    process.exit()
  } catch (e: unknown) {
    console.error(`${String(e)}`.red.inverse)
    process.exit(1)
  }
}

await connectDB()

if (process.argv[2] === '-d') {
  await destroyData()
} else {
  await importData()
}
