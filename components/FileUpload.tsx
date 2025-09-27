import React, { useState, useCallback } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onShowHistory: () => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, onShowHistory }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if(file.type === 'application/pdf' || file.name.endsWith('.pptx')) {
        onFileSelect(file);
      } else {
        alert("Format de fichier non pris en charge. Veuillez sélectionner un fichier PDF ou PPTX.");
      }
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if(file.type === 'application/pdf' || file.name.endsWith('.pptx')) {
        onFileSelect(file);
      } else {
        alert("Format de fichier non pris en charge. Veuillez sélectionner un fichier PDF ou PPTX.");
      }
    }
  }, [onFileSelect]);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200 text-center">
      <h2 className="text-2xl font-semibold text-emerald-800 mb-2">Commencez votre révision</h2>
      <p className="text-gray-600 mb-6">Importez votre cours au format PDF ou PPTX pour générer un QCM personnalisé.</p>
      
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-lg p-10 transition-colors duration-300 ${isDragging ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300 bg-gray-50'}`}
      >
        <input
          type="file"
          id="file-upload"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept=".pdf,.pptx"
          onChange={handleFileChange}
        />
        <div className="flex flex-col items-center justify-center space-y-4">
          <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
          <p className="text-gray-500">
            <span className="font-semibold text-emerald-600">Cliquez pour choisir un fichier</span> ou glissez-déposez le ici
          </p>
          <p className="text-xs text-gray-400">PDF ou PPTX uniquement</p>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={onShowHistory}
          className="w-full bg-white text-emerald-600 font-bold py-3 px-4 rounded-lg border-2 border-emerald-600 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all"
        >
          Voir les quiz sauvegardés
        </button>
      </div>
    </div>
  );
};

export default FileUpload;
