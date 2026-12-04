import express from 'express'
import multer, { type FileFilterCallback } from 'multer'
import path from 'path'

const router = express.Router()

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
    cb(new Error('Images only'))
  }
}

const upload = multer({
  storage,
  fileFilter(req, file, cb) {
    checkFileType(file, cb)
  },
})

router.post('/', upload.single('image'), (req, res) => {
  if (!req.file) {
    res.status(400)
    throw new Error('No image uploaded')
  }
  res.send(req.file.path)
})

export default router
