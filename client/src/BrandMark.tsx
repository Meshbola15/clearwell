/** Clearwell: a water drop held above a reservoir line. */
export default function BrandMark({ size = 32 }: { size?: number }) {
  return <img src="/clearwell-mark.svg" width={size} height={size} alt="" style={{ flexShrink: 0 }} />;
}
