import { BookOpen, Heart, Settings } from 'lucide-react';
import type { BottomTab } from '../../types/settings';

interface BottomNavProps {
  activeTab: BottomTab;
  favoritesCount: number;
  onChangeTab: (tab: BottomTab) => void;
}

export function BottomNav({ activeTab, favoritesCount, onChangeTab }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Navegação principal">
      <button
        type="button"
        className={`bottom-nav__item ${activeTab === 'pokedex' ? 'is-active' : ''}`}
        onClick={() => onChangeTab('pokedex')}
        aria-current={activeTab === 'pokedex' ? 'page' : undefined}
      >
        <BookOpen size={20} />
        <span>Pokédex</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${activeTab === 'favorites' ? 'is-active' : ''}`}
        onClick={() => onChangeTab('favorites')}
        aria-current={activeTab === 'favorites' ? 'page' : undefined}
      >
        <span className="bottom-nav__icon-wrap">
          <Heart size={20} />
          {favoritesCount > 0 && (
            <span className="bottom-nav__badge">
              {favoritesCount > 99 ? '99+' : favoritesCount}
            </span>
          )}
        </span>
        <span>Favoritos</span>
      </button>

      <button
        type="button"
        className={`bottom-nav__item ${activeTab === 'settings' ? 'is-active' : ''}`}
        onClick={() => onChangeTab('settings')}
        aria-current={activeTab === 'settings' ? 'page' : undefined}
      >
        <Settings size={20} />
        <span>Configurações</span>
      </button>
    </nav>
  );
}
