import sources from "virtual:voyageon-images";

export function ResponsiveImage({ src, sizes = "100vw", ...props }) {
  const srcSet = sources[src];
  return <img src={src} srcSet={srcSet} sizes={srcSet ? sizes : undefined} {...props} />;
}

export default function Photo(props) {
  return (
    <div className="photo-frame">
      <ResponsiveImage sizes="(max-width: 900px) 100vw, (max-width: 1920px) 45vw, 865px" loading="lazy" decoding="async" {...props} />
    </div>
  );
}
