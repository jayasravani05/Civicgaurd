import React, { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Camera, X, Video, FileImage } from 'lucide-react';
import { motion } from 'framer-motion';

interface MediaFile {
  id: string;
  file: File;
  type: 'image' | 'video';
  preview: string;
}

const MediaUpload: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: 'criminal' | 'civic' }>();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = useCallback((files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
        const mediaType = file.type.startsWith('image/') ? 'image' : 'video';
        const preview = URL.createObjectURL(file);

        setMediaFiles(prev => [...prev, {
          id,
          file,
          type: mediaType,
          preview
        }]);
      }
    });
  }, []);

  const removeFile = (id: string) => {
    setMediaFiles(prev => {
      const fileToRemove = prev.find(f => f.id === id);
      if (fileToRemove) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter(f => f.id !== id);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const handleContinue = async () => {
    // Convert files to base64 for storage
    const mediaWithBase64 = await Promise.all(
      mediaFiles.map(async (f) => {
        return new Promise<{
          id: string;
          type: 'image' | 'video';
          name: string;
          size: number;
          preview: string;
        }>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              id: f.id,
              type: f.type,
              name: f.file.name,
              size: f.file.size,
              preview: reader.result as string // base64 data URL
            });
          };
          reader.readAsDataURL(f.file);
        });
      })
    );
    
    sessionStorage.setItem('reportMedia', JSON.stringify(mediaWithBase64));
    navigate(`/report-issue/${type}/details`);
  };

  const handleSkip = () => {
    sessionStorage.setItem('reportMedia', JSON.stringify([]));
    navigate(`/report-issue/${type}/details`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4"
    >
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate(`/report-issue/${type}/description`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 ml-4">Media Upload</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center mb-4">
            <FileImage className="w-6 h-6 text-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-800">Add photos or videos (Optional)</h2>
          </div>

          {/* Upload Area */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
              isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
            }`}
          >
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">Drag & drop files here, or click to select</p>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 mr-2" />
              Choose Files
            </label>
            <p className="text-xs text-gray-500 mt-2">Supports: JPG, PNG, MP4, MOV (Max 10MB each)</p>
          </div>

          {/* Uploaded Files */}
          {mediaFiles.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Uploaded Files</h3>
              <div className="space-y-3">
                {mediaFiles.map((file, index) => (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center p-3 bg-gray-50 rounded-lg"
                  >
                    {file.type === 'image' ? (
                      <img
                        src={file.preview}
                        alt="Preview"
                        className="w-12 h-12 object-cover rounded-lg"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center">
                        <Video className="w-6 h-6 text-gray-600" />
                      </div>
                    )}
                    <div className="ml-3 flex-1">
                      <p className="text-sm font-medium text-gray-900">{file.file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(file.file.size / 1024 / 1024).toFixed(1)} MB
                      </p>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="p-1 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          <div className="flex space-x-3 mt-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSkip}
              className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-xl font-medium hover:bg-gray-300 transition-colors"
            >
              Skip
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleContinue}
              className="flex-1 bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 transition-colors"
            >
              Continue
            </motion.button>
          </div>
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <p className="text-sm text-blue-800">
            📷 <strong>Tip:</strong> Photos and videos help authorities understand and address the issue more effectively.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default MediaUpload;
