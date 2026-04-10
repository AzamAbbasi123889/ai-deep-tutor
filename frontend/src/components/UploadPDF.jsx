import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function UploadPDF({ setMessages }) {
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
      setStatus({ type: 'success', message: 'PDF uploaded and processed successfully!' });
      setMessages(prev => [...prev, { role: 'ai', text: `System: ${file.name} context has been added.` }]);
    } catch (error) {
      console.error(error);
      const errMessage = error.response?.data?.detail || 'Failed to upload PDF.';
      setStatus({ type: 'error', message: errMessage });
    } finally {
      setIsUploading(false);
      event.target.value = null; // reset
    }
  };

  return (
    <div className="w-full bg-[#0f172a] p-3 border-b border-gray-800 flex flex-col items-center justify-center gap-2">
      <div className="flex items-center gap-3">
        <label
          htmlFor="pdf-upload"
          className={`flex items-center gap-2 px-4 py-2 rounded-md cursor-pointer transition-colors text-sm font-medium ${
            isUploading 
              ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
              : 'bg-gray-800 border border-gray-600 hover:bg-gray-700 text-gray-200 shadow-sm'
          }`}
        >
          {isUploading ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
          <span>{isUploading ? 'Uploading Document...' : 'Upload PDF Document'}</span>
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
        <div className={`flex items-center gap-2 text-xs font-semibold ${
          status.type === 'error' ? 'text-red-400' :
          status.type === 'success' ? 'text-emerald-400' :
          'text-gray-400'
        }`}>
          {status.type === 'error' && <XCircle size={14} />}
          {status.type === 'success' && <CheckCircle size={14} />}
          {status.message}
        </div>
      )}
    </div>
  );
}
