/** Optimize unsigned, untransformed Cloudinary banners; preserve other image URLs. */
export function homeBannerImage(url: string, width: number): string {
  const marker = "/image/upload/";
  const position = url.indexOf(marker);
  if (!url.startsWith("https://res.cloudinary.com/") || position < 0) return url;
  const tail = url.slice(position + marker.length);
  if (tail.startsWith("s--") || /^(?:[^/]*[,=:])/.test(tail) || /\.(gif|svg)(?:[?#]|$)/i.test(tail)) return url;
  return `${url.slice(0, position + marker.length)}f_auto,q_auto,c_limit,w_${width}/${tail}`;
}
