export const formatDuration = (ms: number | null | undefined) => {
  if (!ms && ms !== 0) {
    return '--:--';
  }
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (totalSeconds % 60).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export const pickImage = (
  images: { url: string; width: number | null; height: number | null }[] | undefined,
  fallback = '/icons/cover-fallback.svg'
) => images?.[0]?.url ?? fallback;
