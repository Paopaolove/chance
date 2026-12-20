import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { AppState } from 'react-native';
import { nextMomentRefreshDelayMs } from './momentClock';

/**
 * 25/10 · Lot E : heure courante qui se met à jour seule à H−1 h (chat, fin du désistement gratuit), H−15,
 * H, H+30, H+6 et toutes les 30 s autour du moment, pour que les boutons qui
 * dépendent de l’heure apparaissent ou disparaissent sans action manuelle.
 */
export function useMomentClock(startsAt: string | readonly string[] | undefined): number {
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Un seul minuteur pour la liste de signets, aligné sur le prochain départ.
  const startMs = typeof startsAt === 'string'
    ? Date.parse(startsAt)
    : startsAt?.reduce((next, iso) => {
        const ms = Date.parse(iso);
        return ms >= nowMs && ms < next ? ms : next;
      }, Infinity) ?? Infinity;

  useFocusEffect(useCallback(() => {
    setNowMs(Date.now());
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') setNowMs(Date.now());
    });
    return () => subscription.remove();
  }, []));

  useEffect(() => {
    if (!Number.isFinite(startMs)) return undefined;
    const delay = nextMomentRefreshDelayMs(startMs, Date.now());
    if (delay === null) return undefined;
    const t = setTimeout(() => setNowMs(Date.now()), delay);
    return () => clearTimeout(t);
  }, [startMs, nowMs]);
  return nowMs;
}
