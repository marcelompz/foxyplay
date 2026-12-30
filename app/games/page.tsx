'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, X, Heart, Play } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import type { OraGame } from '@/types';

export default function CasinoLobbyPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const categoryParam = searchParams.get('category');
  const searchParam = searchParams.get('search');

  const { isAuthenticated, token } = useAuth();
  const [activeCategory, setActiveCategory] = useState(categoryParam || 'all');
  const [searchTerm, setSearchTerm] = useState(searchParam || '');
  const [currentPage, setCurrentPage] = useState(1);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  const { data: games = [], isLoading } = useQuery({
    queryKey: ['casino-games', activeCategory, searchTerm],
    queryFn: async () => {
      if (searchTerm) {
        return api.casino.search(searchTerm);
      }
      if (activeCategory && activeCategory !== 'all') {
        const cat = await api.casino.getCategoryBySlug(activeCategory);
        return cat.games;
      }
      return api.casino.listGames();
    },
  });

  useEffect(() => {
    if (isAuthenticated && token) {
      api.user.getProfile(token)
        .then((profile: any) => {
          setFavoriteIds(profile.favoriteGames || []);
        })
        .catch(() => setFavoriteIds([]));
    } else {
      setFavoriteIds([]);
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    const t = setTimeout(() => {
      setActiveCategory(categoryParam || 'all');
      setCurrentPage(1);
    }, 0);
    return () => clearTimeout(t);
  }, [categoryParam]);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearchTerm(searchParam || '');
      setCurrentPage(1);
    }, 0);
    return () => clearTimeout(t);
  }, [searchParam]);

  const featured = useQuery({
    queryKey: ['casino-featured'],
    queryFn: () => api.casino.getFeatured(),
  }).data;

  const filteredGames = useMemo(() => {
    let list: OraGame[] = games as OraGame[];
    if (activeCategory === 'featured' && featured) {
      list = featured.map(function(f: any) {
        return {
          id: f.gameId,
          name: f.gameName,
          provider: f.provider || 'demo',
          category: 'slots',
          thumbnailUrl: f.thumbnailUrl,
          isActive: true,
          metadata: null,
        };
      });
    }
    if (searchTerm) {
      list = list.filter(function(g: OraGame) {
        return g.name.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }
    if (activeCategory === 'favorites') {
      list = list.filter(function(g: OraGame) {
        return favoriteIds.includes(g.id);
      });
    }
    return list;
  }, [games, activeCategory, searchTerm, favoriteIds, featured]);

  const ITEMS_PER_PAGE = 30;
  const totalGames = filteredGames.length;
  const totalPages = Math.ceil(totalGames / ITEMS_PER_PAGE);
  const paginatedGames = filteredGames.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleToggleFavorite = async function(e: React.MouseEvent, gameId: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || !token) {
      router.push('/login');
      return;
    }
    try {
      await api.user.toggleFavorite(token, gameId);
      setFavoriteIds(function(prev) {
        if (favoriteIds.includes(gameId)) {
          return prev.filter(function(id) { return id !== gameId; });
        }
        return prev.concat([gameId]);
      });
    } catch (err) {
      console.error('Failed to toggle favorite', err);
    }
  };

  const handleSetCategory = function(catId: string) {
    setActiveCategory(catId);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (catId !== 'all') {
      params.set('category', catId);
    } else {
      params.delete('category');
    }
    router.push('/games?' + params.toString());
  };

  const handleSetSearch = function(val: string) {
    setSearchTerm(val);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (val) {
      params.set('search', val);
    } else {
      params.delete('search');
    }
    router.push('/games?' + params.toString());
  };

  const isCategoryActive = function(catId: string) {
    return activeCategory === catId;
  };

  return (
    <div className="min-h-full bg-[#000000] overflow-hidden">
      <div className="pt-12 pb-8 md:pt-20 md:pb-16 px-4 md:px-12 max-w-[1400px] mx-auto">
        <div className="mb-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center space-x-3">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            <h2 className="text-xl font-black text-white uppercase tracking-widest">
              <span className="gold-text">{activeCategory.replace('-', ' ')}</span>
              <span className="opacity-40">Univers</span>
            </h2>
          </div>

          <div className="relative w-full md:w-80 group">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-500">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Rechercher un jeu..."
              value={searchTerm}
              onChange={function(e) {
                handleSetSearch(e.target.value);
              }}
              className="w-full pl-11 pr-10 py-3 bg-white/[0.03] border border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white placeholder-gray-500 focus:outline-none focus:border-blue-600/50"
            />
            {searchTerm && (
              <button
                onClick={function() {
                  handleSetSearch('');
                }}
                className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="mb-12 space-y-6">
          <div className="hidden md:flex items-center space-x-2 overflow-x-auto no-scrollbar py-2 -mx-4 px-4 md:mx-0 md:px-0 scroll-smooth border-b border-white/5 pb-6">
            {['all', 'favorites', 'featured', 'slots', 'table-games'].map(function(catId) {
              var catName = catId === 'all' ? 'Tous' : catId === 'favorites' ? 'Favoris' : catId === 'featured' ? 'À la une' : catId === 'slots' ? 'Slots' : 'Jeux de Table';
              var catIcon = catId === 'all' ? '★' : catId === 'favorites' ? '♥' : catId === 'featured' ? '⭐' : catId === 'slots' ? '🎰' : '🃏';
              var isActive = isCategoryActive(catId);
              var cls = 'shrink-0 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap border flex items-center ' +
                (isActive ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/5 text-gray-400 hover:text-white');
              return (
                <button key={catId} onClick={function() { handleSetCategory(catId); }} className={cls}>
                  <span className="mr-2 text-xs">{catIcon}</span>
                  {catName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
          {isLoading ? (
            Array(12).fill(0).map(function(_, i) {
              return <div key={i} className="aspect-[3/4] bg-white/5 rounded-2xl animate-pulse" />;
            })
          ) : paginatedGames.length === 0 ? (
            <div className="col-span-full py-24 text-center">
              <p className="text-gray-600 font-black text-xs uppercase tracking-[0.5em]">Aucun jeu trouvé</p>
            </div>
          ) : (
            paginatedGames.map(function(game: OraGame, i: number) {
              return (
                <div key={game.id} className="group relative p-1 bg-white/5 rounded-2xl border border-white/5 hover:scale-[1.02]">
                  <div className="relative aspect-[3/4] bg-[#000000] rounded-lg overflow-hidden">
                    <Link href={'/games/' + game.id} className="absolute inset-0 z-10 block">
                      <Image
                        src={game.thumbnailUrl || '/images/default-game.jpg'}
                        alt={game.name}
                        fill
                        unoptimized
                        className="object-cover opacity-80 group-hover:opacity-100"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 z-20">
                        <div className="bg-blue-600 w-16 h-16 rounded-full flex items-center justify-center">
                          <Play size={24} fill="white" className="text-white" />
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 w-full p-4 z-20">
                        <h3 className="text-[10px] font-black text-white uppercase tracking-tight leading-none mb-1 truncate">{game.name}</h3>
                        <p className="text-[7px] font-black text-blue-600 uppercase tracking-widest opacity-80">{game.provider}</p>
                      </div>
                    </Link>
                    <button
                      onClick={function(e) { handleToggleFavorite(e, game.id); }}
                      className="absolute top-3 right-3 z-30 p-2 bg-black/40 hover:bg-black/70 rounded-full"
                    >
                      <Heart
                        size={14}
                        fill={favoriteIds.includes(game.id) ? '#ef4444' : 'none'}
                        className={favoriteIds.includes(game.id) ? 'text-red-500' : 'text-gray-400'}
                      />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-16 flex flex-col sm:flex-row items-center justify-between gap-4 p-6 bg-white/5 rounded-3xl border border-white/5">
            <span className="text-[9px] font-black text-gray-500 uppercase">
              Affichage {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, totalGames)} sur {totalGames} jeux
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={function() {
                  setCurrentPage(function(prev) { return Math.max(prev - 1, 1); });
                }}
                disabled={currentPage === 1}
                className="px-4 py-2.5 rounded-xl text-[9px] font-black border border-white/5 bg-transparent text-gray-400 hover:text-white disabled:opacity-30"
              >
                Précédent
              </button>
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }).map(function(_, idx) {
                  var pageNum = idx + 1;
                  var isAdjacent = Math.abs(currentPage - pageNum) <= 1;
                  var isFirstOrLast = pageNum === 1 || pageNum === totalPages;
                  if (isFirstOrLast || isAdjacent) {
                    var pgCls = 'w-9 h-9 rounded-xl text-[9px] font-black border transition-all ' +
                      (currentPage === pageNum
                        ? 'bg-blue-600 border-blue-600/50 text-white'
                        : 'bg-transparent border-white/5 text-gray-500');
                    return (
                      <button key={pageNum} onClick={function() { setCurrentPage(pageNum); }} className={pgCls}>
                        {pageNum}
                      </button>
                    );
                  }
                  return null;
                })}
              </div>
              <button
                onClick={function() {
                  setCurrentPage(function(prev) { return Math.min(prev + 1, totalPages); });
                }}
                disabled={currentPage === totalPages}
                className="px-4 py-2.5 rounded-xl text-[9px] font-black border border-white/5 bg-transparent text-gray-400 hover:text-white disabled:opacity-30"
              >
                Suivant
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
