import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function Upload({ setMessages }) {
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file || file.type !== 'application/pdf') {
      setStatus({ type: 'error', message: 'Please upload a valid PDF file.' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setStatus({ type: 'loading', message: `Uploading ${file.name}...` });

    try {
      const response = await axios.post('http://localhost:8000/upload-pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setStatus({ type: 'success', message: 'PDF processed successfully!' });
      setMessages(prev => [...prev, { text: `System: ${file.name} uploaded and processed.`, isAi: true }]);
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: error.response?.data?.detail || 'Failed to upload PDF.' });
    } finally {
      setIsUploading(false);
      // Clear event value so same file can be uploaded again if needed
      event.target.value = null;
    }
  };

  return (
    <div className="w-full bg-gray-800 p-4 border-b border-gray-700 flex flex-col items-center justify-center gap-3">
      <div className="flex items-center gap-4">
        <label
          htmlFor="pdf-upload"
          className={`flex items-center gap-2 px-4 py-2 rounded-md cursor-pointer transition-colors ${
            isUploading 
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
          }`}
        >
          {isUploading ? <Loader2 size={18} className="animate-spin" /> : <UploadCloud size={18} />}
          <span>{isUploading ? 'Uploading...' : 'Upload Knowledge PDF'}</span>
        </label>
        <input
          id="pdf-upload"
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={handleFileUpload}
          disabled={isUploading}
        />
      </div>

      {status.message && (
        <div className={`flex items-center gap-2 text-sm ${
          status.type === 'error' ? 'text-red-400' :
          status.type === 'success' ? 'text-emerald-400' :
          'text-gray-300'
        }`}>
          {status.type === 'error' && <XCircle size={14} />}
          {status.type === 'success' && <CheckCircle size={14} />}
          {status.message}
        </div>
      )}
    </div>
  );
}
