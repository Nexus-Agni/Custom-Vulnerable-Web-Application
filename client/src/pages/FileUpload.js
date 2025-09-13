import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const FileUpload = () => {
  const [files, setFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchUploadedFiles();
  }, []);

  const fetchUploadedFiles = async () => {
    try {
      const response = await axios.get('/api/upload/list');
      setUploadedFiles(response.data.files);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast.error('Failed to fetch uploaded files');
    }
  };

  const handleFileSelect = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSingleUpload = async (e) => {
    e.preventDefault();
    
    if (files.length === 0) {
      toast.error('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', files[0]);

    try {
      // VULNERABLE: No file type validation
      // VULNERABLE: No file size validation
      // VULNERABLE: No authentication check
      const response = await axios.post('/api/upload/single', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('File uploaded successfully!');
      setFiles([]);
      fetchUploadedFiles();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed');
    }
  };

  const handleMultipleUpload = async (e) => {
    e.preventDefault();
    
    if (files.length === 0) {
      toast.error('Please select files');
      return;
    }

    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    try {
      // VULNERABLE: No file type validation
      // VULNERABLE: No file size validation
      // VULNERABLE: No authentication check
      const response = await axios.post('/api/upload/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success(`${files.length} files uploaded successfully!`);
      setFiles([]);
      fetchUploadedFiles();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload failed');
    }
  };

  const handleDownload = async (filename) => {
    try {
      // VULNERABLE: Path traversal vulnerability
      window.open(`/api/upload/download/${filename}`, '_blank');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Download failed');
    }
  };

  const handleDelete = async (filename) => {
    if (!window.confirm('Are you sure you want to delete this file?')) {
      return;
    }

    try {
      // VULNERABLE: No authentication check
      // VULNERABLE: No authorization check
      await axios.delete(`/api/upload/${filename}`);
      toast.success('File deleted successfully!');
      fetchUploadedFiles();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Delete failed');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>File Upload</h1>
        <p>Upload files to the server. <strong>Warning:</strong> This endpoint has no security validation!</p>
        
        <div className="alert alert-warning">
          <strong>Vulnerabilities:</strong>
          <ul>
            <li>No file type validation</li>
            <li>No file size limits</li>
            <li>No authentication required</li>
            <li>Path traversal in download/delete</li>
            <li>Arbitrary file execution possible</li>
          </ul>
        </div>

        <form onSubmit={handleSingleUpload}>
          <div className="form-group">
            <label htmlFor="file">Select File:</label>
            <input
              type="file"
              id="file"
              onChange={handleFileSelect}
              multiple
            />
          </div>
          <button type="submit" className="btn">Upload Single File</button>
        </form>

        <form onSubmit={handleMultipleUpload} className="mt-3">
          <button type="submit" className="btn btn-success">Upload Multiple Files</button>
        </form>
      </div>

      <div className="card">
        <h2>Uploaded Files</h2>
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Filename</th>
                <th>Size</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {uploadedFiles.map((file, index) => (
                <tr key={index}>
                  <td>{file.filename}</td>
                  <td>{(file.size / 1024).toFixed(2)} KB</td>
                  <td>{new Date(file.created).toLocaleString()}</td>
                  <td>
                    <button 
                      onClick={() => handleDownload(file.filename)}
                      className="btn btn-sm"
                    >
                      Download
                    </button>
                    <button 
                      onClick={() => handleDelete(file.filename)}
                      className="btn btn-sm btn-danger"
                      style={{ marginLeft: '5px' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h2>Exploitation Examples</h2>
        <div className="alert alert-danger">
          <strong>Dangerous File Types:</strong>
          <ul>
            <li>PHP files (.php) - Can execute server-side code</li>
            <li>JSP files (.jsp) - Java server pages</li>
            <li>ASP files (.asp) - Active server pages</li>
            <li>Shell scripts (.sh, .bat) - Command execution</li>
            <li>Executable files (.exe, .bin) - Direct execution</li>
          </ul>
        </div>
        
        <div className="alert alert-info">
          <strong>Path Traversal Examples:</strong>
          <ul>
            <li>../../../etc/passwd</li>
            <li>..\..\..\windows\system32\drivers\etc\hosts</li>
            <li>....//....//....//etc/passwd</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
