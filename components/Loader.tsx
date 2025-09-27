import React from 'react';

interface LoaderProps {
    text: string;
}

const Loader: React.FC<LoaderProps> = ({ text }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-xl shadow-lg border border-gray-200">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-emerald-500"></div>
      <h3 className="mt-6 text-lg font-semibold text-emerald-800">Génération en cours</h3>
      <p className="mt-2 text-gray-600 max-w-md">{text}</p>
    </div>
  );
};

export default Loader;
