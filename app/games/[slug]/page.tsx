'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Play, Heart, ShieldCheck, Zap, Smartphone, Gamepad2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import type { OraGame } from '@/types';

const SYMBOLS = ['🍒', '🍋', '🍊', '🍇', '🍉', '7⃣', '⭐', '💎'];

function randomSymbol(): string {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

export default function GameDetailPage() {
  const params = useParams();
  const routeId = (params.slug || '') as string;
  const router = useRouter();
  const { isAuthenticated, token, user, openLogin, updateUser } = useAuth();

  const [game, setGame] = useState<OraGame | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isPlaying, setIsPlaying] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<'win' | 'loss' | null>(null);
  const [winAmount, setWinAmount] = useState(0);
  const [symbols, setSymbols] = useState<string[][]>([
    [randomSymbol(), randomSymbol(), randomSymbol()],
    [randomSymbol(), randomSymbol(), randomSymbol()],
    [randomSymbol(), randomSymbol(), randomSymbol()],
  ]);
  const [betAmount, setBetAmount] = useState(1);
  const [playError, setPlayError] = useState('');

  const fetchGame = useCallback(async function() {
    try {
      setIsLoading(true);
      let g: OraGame | null = null;
      try {
        g = await api.casino.getGame(routeId);
      } catch {
        g = {
          id: routeId,
          name: 'Slot Sandbox',
          provider: 'demo',
          category: 'slots',
          thumbnailUrl: null,
          isActive: true,
          metadata: null,
        };
      }
      setGame(g);
    } finally {
      setIsLoading(false);
    }
  }, [routeId]);

  useEffect(function() {
    fetchGame();
  }, [fetchGame]);

  useEffect(function() {
    if (isPlaying) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return function() {
      document.body.style.overflow = '';
    };
  }, [isPlaying]);

  const refreshBalance = useCallback(async function() {
    if (!user || !token) return;
    try {
      const profile = await api.user.getProfile(token);
      updateUser({ balance: profile.balance });
    } catch {
      // ignore
    }
  }, [user, token, updateUser]);

  const handleSpin = async function() {
    if (!isAuthenticated) {
      openLogin();
      return;
    }
    if (!game || spinning) return;
    setPlayError('');
    setResult(null);

    try {
      setSpinning(true);
      setIsPlaying(true);

      await api.casino.startRound(game.id, 'USD');

      var newSymbols: string[][] = [];
      for (var row = 0; row < 3; row++) {
        newSymbols.push([randomSymbol(), randomSymbol(), randomSymbol()]);
      }
      setSymbols(newSymbols);

      await new Promise(function(r) { setTimeout(r, 1500); });

      const end = await api.casino.endRound('round-' + routeId);
      var outcome = (end.outcome || {}) as any;
      var won = outcome.won ?? (outcome.winAmount ? Number(outcome.winAmount) > 0 : false);
      var winRaw = outcome.winAmount ?? outcome.payout ?? 0;
      var winNum = typeof winRaw === 'string' ? parseFloat(winRaw) : Number(winRaw) || 0;

      setWinAmount(winNum);
      setResult(winNum > 0 ? 'win' : 'loss');

      await refreshBalance();
    } catch (err) {
      var msg = err instanceof Error ? err.message : 'Erreur inconnue';
      setPlayError(msg);
    } finally {
      setSpinning(false);
      setIsPlaying(false);
    }
  };

  const handleQuitGame = function() {
    setIsPlaying(false);
    setResult(null);
    setSymbols([
      [randomSymbol(), randomSymbol(), randomSymbol()],
      [randomSymbol(), randomSymbol(), randomSymbol()],
      [randomSymbol(), randomSymbol(), randomSymbol()],
    ]);
  };

  const handleToggleFavorite = async function() {
    if (!isAuthenticated || !token) {
      openLogin();
      return;
    }
    if (!game) return;
    try {
      await api.user.toggleFavorite(token, game.id);
    } catch {
      alert('Échec de la mise à jour des favoris.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050508] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-full border-t-2 border-blue-500 animate-spin" />
        <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] animate-pulse">Chargement...</p>
      </div>
    );
  }

  if (error || !game) {
    return (
      <div className="min-h-screen bg-[#050508] flex items-center justify-center px-4">
        <div className="text-center p-8 bg-white/5 border border-white/5 rounded-3xl max-w-md w-full backdrop-blur-xl">
          <p className="text-red-400 font-black text-xs uppercase tracking-widest mb-6">{error || 'Jeu non trouvé'}</p>
          <Link href="/games" className="inline-flex items-center space-x-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-black text-[9px] uppercase tracking-widest transition-all">
            <ArrowLeft size={12} />
            <span>Retour aux Jeux</span>
          </Link>
        </div>
      </div>
    );
  }

  var formatTnd = function(value?: number) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return 'N/A';
    return new Intl.NumberFormat('fr-TN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) + ' TND';
  };

  var showResult = isPlaying && !spinning && result !== null;
  var playBtnCls = 'py-4.5 px-8 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-[0_10px_25px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center space-x-2 border border-blue-500/20';
  var playBtnDisabledCls = playBtnCls + ' disabled:bg-blue-600/50 disabled:pointer-events-none';

  var statsCls = 'bg-white/5 border border-white/5 rounded-3xl p-6 backdrop-blur-md space-y-6 ' + (isPlaying ? 'hidden' : '');
  var shieldCls = 'bg-white/5 border border-white/5 rounded-3xl p-6 backdrop-blur-md space-y-4 ' + (isPlaying ? 'hidden' : '');
  var favCls = 'bg-white/5 border border-white/5 rounded-3xl p-6 backdrop-blur-md ' + (isPlaying ? 'hidden' : '');

  return (
    <div className="min-h-screen bg-[#000000] text-white overflow-hidden pb-24">
      <div className="pt-8 px-4 md:px-12 mx-auto space-y-8 max-w-[1400px]">
        <div className="flex items-center justify-start">
          <button onClick={function() { router.back(); }} className="inline-flex items-center space-x-2 text-gray-500 hover:text-white group">
            <ArrowLeft size={16} className="transform group-hover:-translate-x-1" />
            <span className="text-[10px] font-black uppercase tracking-widest">Retour</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl md:text-4xl font-black uppercase tracking-wider">{game.name}</h1>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest px-3 py-1 bg-blue-600/10 border border-blue-600/20 rounded-lg">{game.provider}</span>
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-3 py-1 bg-white/5 border border-white/5 rounded-lg capitalize">{game.category}</span>
              </div>
              {playError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-[10px] font-black uppercase tracking-widest text-center">{playError}</div>
              )}
              {!isPlaying && (
                <div className="space-y-3">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Mise par tour</label>
                  <div className="flex gap-2">
                    {[1, 5, 10].map(function(b) {
                      var isSelected = betAmount === b;
                      var bCls = 'px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ' +
                        (isSelected ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/5 text-gray-400 hover:text-white');
                      return (
                        <button key={b} onClick={function() { setBetAmount(b); }} className={bCls}>
                          {formatTnd(b)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="relative aspect-video rounded-3xl border border-white/5 bg-[#000]/60 overflow-hidden">
              {!isPlaying && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Image src={game.thumbnailUrl || '/images/default-game.jpg'} alt={game.name} fill unoptimized priority className="object-cover opacity-85" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
                  <button
                    onClick={handleSpin}
                    disabled={!isAuthenticated}
                    className={!isAuthenticated ? playBtnDisabledCls : playBtnCls}
                  >
                    {!isAuthenticated ? (
                      <span>Connectez-vous pour jouer</span>
                    ) : (
                      <>
                        <Play size={14} fill="white" />
                        <span>Tourner {formatTnd(betAmount)}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
              {showResult && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20">
                  <div className="grid grid-cols-3 gap-1 h-48">
                    {[0, 1, 2].map(function(row) {
                      return (
                        <div key={row} className="col-span-3 grid grid-cols-3 gap-1">
                          {symbols[row].map(function(sym, col) {
                            return (
                              <div key={col} className="aspect-square rounded-xl flex items-center justify-center text-2xl font-bold bg-white/10 border border-white/20">
                                {sym}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-4 text-center">
                    {result === 'win' ? (
                      <p className="text-green-400 font-black text-xs uppercase tracking-widest">Gagné {formatTnd(winAmount)}</p>
                    ) : (
                      <p className="text-red-400 font-black text-xs uppercase tracking-widest">Perdu {formatTnd(betAmount)}</p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Mise</span>
                    <span className="text-[10px] font-black text-white">{formatTnd(betAmount)}</span>
                  </div>
                  <div className="mt-6 space-y-3">
                    <button
                      onClick={handleSpin}
                      disabled={spinning}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs uppercase tracking-widest rounded-xl"
                    >
                      Rejouer
                    </button>
                    <button
                      onClick={handleQuitGame}
                      className="w-full py-3 border border-white/5 rounded-xl text-white font-black text-xs uppercase tracking-widest"
                    >
                      Quitter
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className={statsCls}>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-500 flex items-center space-x-2">
                <Gamepad2 size={14} />
                <span>Statistiques Jeu</span>
              </h3>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2.5 border-b border-white/5 gap-2">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center sm:text-left">RTP</span>
                  <span className="px-3 py-1 bg-blue-600/10 border border-blue-600/20 text-blue-400 text-[10px] font-black rounded-lg text-center">96.0%</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2.5 border-b border-white/5 gap-2">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center sm:text-left">Volatilité</span>
                  <span className="px-3 py-1 border text-[10px] font-black rounded-lg capitalize text-center bg-yellow-500/10 border-yellow-500/20 text-yellow-400">Moyenne</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2.5 border-b border-white/5 gap-2">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center sm:text-left">Mise Minimale</span>
                  <span className="text-[10px] font-black text-white text-center">{formatTnd(1)}</span>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2.5 gap-2">
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center sm:text-left">Mise Maximale</span>
                  <span className="text-[10px] font-black text-white text-center">{formatTnd(100)}</span>
                </div>
              </div>
            </div>

            <div className={shieldCls}>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-500 flex items-center space-x-2">
                <ShieldCheck size={14} />
                <span>Résolu 100% Backend</span>
              </h3>
              <ul className="space-y-3.5 text-[9px] font-black uppercase tracking-wider text-gray-400">
                <li className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center"><ShieldCheck size={14} /></div>
                  <span>RNG résolu côté serveur</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center"><Zap size={14} /></div>
                  <span>Débit et crédit instantanés</span>
                </li>
                <li className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center"><Smartphone size={14} /></div>
                  <span>Sans iframe tiers</span>
                </li>
              </ul>
            </div>
          </div>

          <div className={favCls}>
            <div className="bg-white/5 border border-white/5 rounded-3xl p-6 backdrop-blur-md">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-blue-500 flex items-center space-x-2">
                <Heart size={14} />
                <span>Favoris</span>
              </h3>
              <button
                onClick={handleToggleFavorite}
                className="w-full py-3 border border-white/5 rounded-xl text-white font-black text-xs uppercase tracking-widest hover:bg-white/10"
              >
                {isAuthenticated ? 'Ajouter aux favoris' : 'Connectez-vous pour enregistrer'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
