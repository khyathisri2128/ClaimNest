const multer = require('multer');
const { getGridFSBucket } = require('../config/db');
const { Readable } = require('stream');

// Configure multer with memory storage
const storage = multer.memoryStorage();
const multerInstance = multer({ storage });
const upload = multerInstance.array('files', 10); // Accept up to 10 document uploads at once

// Helper function to upload file buffer to GridFSBucket
const uploadToGridFS = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const bucket = getGridFSBucket();
      const filename = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
      const uploadStream = bucket.openUploadStream(filename, {
        contentType: file.mimetype
      });

      const readableStream = new Readable();
      readableStream.push(file.buffer);
      readableStream.push(null);

      readableStream.pipe(uploadStream)
        .on('finish', () => {
          resolve({
            fileId: uploadStream.id,
            filename: filename,
            contentType: file.mimetype,
            size: file.size
          });
        })
        .on('error', (err) => {
          reject(err);
        });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { upload, uploadToGridFS };
