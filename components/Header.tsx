import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-gradient-to-r from-emerald-600 to-green-500 shadow-md">
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Niema
        </h1>
        <p className="text-emerald-100">Votre assistante d'étude personnelle</p>
      </div>
    </header>
  );
};

export default Header;