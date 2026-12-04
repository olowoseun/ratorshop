import express from 'express'
import multer, { type FileFilterCallback } from 'multer'
import path from 'path'

import { isAdmin, requireAuth } from '../middleware/auth.js'

const router = express.Router()

/** A file that isn't a JPG or PNG: the client's mistake, so the error handler answers 400. */
export class InvalidFileTypeError extends Error {
  readonly status = 400

  constructor() {
    super('Images only')
  }
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, 'uploads/')
  },
  filename(req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`)
  },
})

function checkFileType(file: Express.Multer.File, cb: FileFilterCallback): void {
  const fileTypes = /jpg|jpeg|png/
  const extname = fileTypes.test(path.extname(file.originalname).toLowerCase())
  const mimeType = fileTypes.test(file.mimetype)

  if (extname && mimeType) {
    cb(null, true)
  } else {
    cb(new InvalidFileTypeError())
  }
}

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    checkFileType(file, cb)
  },
})

// Admins only (product images). The checks run before multer, so a rejected request never
// writes a file to disk.
router.post('/', requireAuth, isAdmin, upload.single('image'), (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('No image uploaded')
  }
  res.send(req.file.path)
})

export default router
