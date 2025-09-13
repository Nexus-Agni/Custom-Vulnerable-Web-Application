const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// VULNERABLE: Multer configuration with no security
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = './uploads';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // VULNERABLE: Using original filename without sanitization
    cb(null, file.originalname);
  }
});

// VULNERABLE: No file type validation
// VULNERABLE: No file size limits
// VULNERABLE: No MIME type checking
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB - too large
  },
  fileFilter: function (req, file, cb) {
    // VULNERABLE: Accept all file types
    cb(null, true);
  }
});

// VULNERABLE: File upload endpoint
router.post('/single', upload.single('file'), (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No file validation
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    // VULNERABLE: Return file information without sanitization
    res.json({
      message: 'File uploaded successfully',
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        size: req.file.size,
        mimeType: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({
      error: 'File upload failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Multiple file upload
router.post('/multiple', upload.array('files', 10), (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: No file validation
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }
    
    const uploadedFiles = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      path: file.path,
      size: file.size,
      mimeType: file.mimetype
    }));
    
    res.json({
      message: 'Files uploaded successfully',
      files: uploadedFiles
    });
  } catch (error) {
    console.error('Multiple file upload error:', error);
    res.status(500).json({
      error: 'File upload failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: File download endpoint (path traversal vulnerability)
router.get('/download/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: Path traversal vulnerability
    const filePath = path.join('./uploads', filename);
    
    // VULNERABLE: No path validation
    if (fs.existsSync(filePath)) {
      res.download(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    console.error('File download error:', error);
    res.status(500).json({
      error: 'File download failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: List uploaded files
router.get('/list', (req, res) => {
  try {
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    
    const uploadPath = './uploads';
    
    if (!fs.existsSync(uploadPath)) {
      return res.json({ files: [] });
    }
    
    const files = fs.readdirSync(uploadPath).map(filename => {
      const filePath = path.join(uploadPath, filename);
      const stats = fs.statSync(filePath);
      
      return {
        filename: filename,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime
      };
    });
    
    res.json({ files: files });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({
      error: 'Failed to list files',
      message: error.message,
      stack: error.stack
    });
  }
});

// VULNERABLE: Delete file endpoint
router.delete('/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    
    // VULNERABLE: No authentication check
    // VULNERABLE: No authorization check
    // VULNERABLE: Path traversal vulnerability
    
    const filePath = path.join('./uploads', filename);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      res.json({ message: 'File deleted successfully' });
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      error: 'Failed to delete file',
      message: error.message,
      stack: error.stack
    });
  }
});

module.exports = router;
