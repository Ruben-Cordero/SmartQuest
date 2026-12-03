import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

export function useQuizTimer(deadline, active, onExpire) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (deadline == null || !active) return;

    let interval;
    function tick() {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0) {
        clearInterval(interval);
        onExpire();
      }
      return seconds;
    }

    if (tick() === 0) return;
    interval = setInterval(tick, 250);
    // El sistema puede suspender los intervalos en segundo plano.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [active, deadline, onExpire]);

  return remaining;
}
