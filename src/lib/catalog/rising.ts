export type StarHistory = Record<
  string,
  {
    repository: string;
    samples: [number, number][];
  }
>;

const day = 86_400_000;

export function updateHistory(
  previous: StarHistory,
  observations: {
    sourceId: string;
    repository: { owner: string; name: string };
    community: { stargazersCount: number };
  }[],
  now: number,
): StarHistory {
  const history: StarHistory = {};
  for (const [id, entry] of Object.entries(previous)) {
    const samples = entry.samples.filter(
      ([time]) => time >= now - 60 * day && time <= now,
    );
    if (samples.length) history[id] = { ...entry, samples };
  }
  for (const { sourceId, repository, community } of observations) {
    const samples = history[sourceId]?.samples ?? [];
    const stars = community.stargazersCount;
    // Keep both ends of a plateau so a later gain is dated correctly.
    if (Math.floor((samples.at(-1)?.[0] ?? -1) / day) === Math.floor(now / day))
      samples.pop();
    if (samples.at(-1)?.[1] === stars && samples.at(-2)?.[1] === stars)
      samples.pop();
    samples.push([now, stars]);
    history[sourceId] = {
      repository: repository.owner + "/" + repository.name,
      samples,
    };
  }
  return history;
}

export function risingScore(samples: number[][], now: number) {
  let weighted = 0;
  for (let i = 1; i < samples.length; i++) {
    const [start, before] = samples[i - 1];
    const [end, after] = samples[i];
    if (end <= start || end > now || after <= before) continue;
    // Spread net gains over missed days, including days outside the window.
    const days = Math.max(1, Math.round((end - start) / day));
    for (let offset = 0; offset < days; offset++) {
      const age = (now - end) / day + offset;
      if (age >= 42) break;
      weighted += ((after - before) / days) * 2 ** (-age / 7);
    }
  }
  return weighted / (5 + (samples.at(-1)?.[1] ?? 0)) ** 0.65;
}
