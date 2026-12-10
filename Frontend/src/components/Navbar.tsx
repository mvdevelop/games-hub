import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GiGamepad,
  GiHouse,
  GiNewspaper,
  GiFire,
  GiChatBubble,
  GiLightBulb,
  GiDuel,
  GiTrophy,
} from 'react-icons/gi';
import { FaSearch } from 'react-icons/fa';

interface NavLink {
  name: string;
  path: string;
  icon: React.ReactNode;
}

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/games?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMenuOpen(false);
    }
  };

  const navLinks: NavLink[] = [
    { name: 'Início', path: '/', icon: <GiHouse size={20} /> },
    { name: 'Notícias', path: '/news', icon: <GiNewspaper size={20} /> },
    { name: 'Games', path: '/games', icon: <GiGamepad size={20} /> },
    { name: 'Detonados', path: '/detonados', icon: <GiFire size={20} /> },
    { name: 'Fórum', path: '/forum', icon: <GiChatBubble size={20} /> },
    { name: 'Quiz', path: '/quiz', icon: <GiLightBulb size={20} /> },
    { name: 'Batalhas', path: '/battles', icon: <GiDuel size={20} /> },
    { name: 'Ranking', path: '/ranking', icon: <GiTrophy size={20} /> },
  ];

  return (
    <nav className="fixed top-0 w-full bg-gray-900/95 backdrop-blur-md z-50 border-b border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
              <GiGamepad className="text-white" size={24} />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Games-Hub
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
              >
                {link.icon}
                <span className="text-sm">{link.name}</span>
              </Link>
            ))}
          </div>

          {/* Search Bar Desktop */}
          <div className="hidden md:block w-64">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar games..."
                className="w-full px-3 py-2 pl-10 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white text-sm"
                aria-label="Buscar games"
              />
              <FaSearch className="absolute left-3 top-2.5 text-gray-400" size={16} />
            </form>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden text-gray-300 hover:text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Alternar menu"
            aria-expanded={isMenuOpen}
          >
            <GiGamepad size={28} />
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
            <div className="space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="flex items-center space-x-3 p-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-md transition"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.icon}
                  <span>{link.name}</span>
                </Link>
              ))}
              <form
                onSubmit={handleSearch}
                className="pt-3 border-t border-gray-700 relative"
              >
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar..."
                  className="w-full px-3 py-2 pl-10 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
                  aria-label="Buscar"
                />
                <FaSearch
                  className="absolute left-3 top-2.5 text-gray-400"
                  size={16}
                />
                <button
                  type="submit"
                  className="w-full mt-2 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-md hover:opacity-90 transition"
                >
                  Buscar
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
