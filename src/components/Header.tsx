import { motion } from 'framer-motion';
import { Sun, Moon, BookMarked, Heart, RotateCcw, Book } from 'lucide-react';
import { useMatchBook } from '../hooks/useMatchBook';

interface HeaderProps {
  showSwapBooks?: boolean;
  onSwapBooks?: () => void;
  onGoHome?: () => void;
  onOpenLibrary?: () => void;
}

const GITHUB_URL = 'https://github.com/LucasLibonatti/MatchBook';

export function Header({
  showSwapBooks = false,
  onSwapBooks,
  onGoHome,
  onOpenLibrary,
}: HeaderProps) {
  const { theme, toggleTheme, matches } = useMatchBook();
  const isDark = theme === 'dark';
  const matchCount = matches.length;

  return (
    <motion.header
      className="sticky top-0 z-40 backdrop-blur-md border-b"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 85%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 rounded-xl px-2 py-1 -ml-2 transition-opacity hover:opacity-80 focus-ring cursor-pointer"
          aria-label="Voltar para a página inicial (mantém os livros escolhidos)"
        >
          <Book className="w-7 h-7" style={{ color: 'var(--accent-primary)' }} />
          <span className="font-display italic text-xl sm:text-2xl" style={{ color: 'var(--text-primary)' }}>
            Match<span style={{ color: 'var(--accent-primary)' }}>Book</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          {showSwapBooks && onSwapBooks && (
            <motion.button
              type="button"
              onClick={onSwapBooks}
              className="btn-secondary hidden sm:flex items-center gap-2 focus-ring cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-label="Trocar 3 livros base"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="font-mono text-xs">Trocar 3 Livros</span>
            </motion.button>
          )}

          <motion.a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost p-2 rounded-xl focus-ring flex items-center justify-center"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Ver código no GitHub"
            title="GitHub — LucasLibonatti/MatchBook"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 fill-current"
              aria-hidden="true"
            >
              <path d="M12 1.27a11 11 0 0 0-3.48 21.46c.55.09.73-.24.73-.53v-1.85c-3.03.66-3.67-1.45-3.67-1.45-.5-1.26-1.21-1.6-1.21-1.6-.99-.68.07-.66.07-.66 1.09.08 1.67 1.12 1.67 1.12.97 1.66 2.54 1.18 3.16.9.1-.7.38-1.18.69-1.45-2.42-.27-4.96-1.21-4.96-5.4 0-1.19.42-2.16 1.12-2.92-.11-.28-.49-1.39.11-2.89 0 0 .92-.29 3 1.12a10.4 10.4 0 0 1 5.5 0c2.08-1.41 3-1.12 3-1.12.6 1.5.22 2.61.11 2.89.7.76 1.12 1.73 1.12 2.92 0 4.2-2.55 5.12-4.98 5.39.39.34.74 1.01.74 2.04v3.02c0 .29.19.63.74.53A11 11 0 0 0 12 1.27Z" />
            </svg>
          </motion.a>

          <motion.button
            type="button"
            onClick={toggleTheme}
            className="btn-ghost p-2 rounded-xl focus-ring cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
          >
            {isDark ? (
              <Sun className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            ) : (
              <Moon className="w-5 h-5" style={{ color: 'var(--text-secondary)' }} />
            )}
          </motion.button>

          {onOpenLibrary && (
            <motion.button
              type="button"
              onClick={onOpenLibrary}
              className="btn-secondary flex items-center gap-2 relative focus-ring cursor-pointer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-label={`Minha Biblioteca (${matchCount} livros salvos)`}
            >
              <BookMarked className="w-4 h-4" />
              <Heart className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              {matchCount > 0 && (
                <motion.span
                  key={matchCount}
                  className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center text-[10px] font-mono font-bold"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'white',
                  }}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 15, stiffness: 250 }}
                >
                  {matchCount > 99 ? '99+' : matchCount}
                </motion.span>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </motion.header>
  );
}
